import {
  appConfigApiClient as appConfig,
  internalApiClient as internalApi,
} from 'lib/api';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import {
  ApplicationConfig,
  ApplicationConfigPropertiesKafkaClusters,
  ApplicationInfo,
} from 'generated-sources';
import { QUERY_REFETCH_OFF_OPTIONS } from 'lib/constants';

export function useAuthSettings() {
  return useSuspenseQuery({
    queryKey: ['app', 'authSettings'],
    queryFn: () => appConfig.getAuthenticationSettings(),
    ...QUERY_REFETCH_OFF_OPTIONS,
  });
}

// Both successful and failed form logins can redirect. A saved Spring
// request may no longer exist, so verify the session on the protected API.
async function loadAppInfo() {
  const data = await appConfig.getApplicationInfoRaw({ cache: 'no-store' });
  const redirect = /\/(login|auth)\/?$/.test(
    new URL(data.raw.url, window.location.href).pathname
  );
  const response: ApplicationInfo = redirect ? {} : await data.value();
  return { redirect, response };
}

export function useAuthenticate() {
  const client = useQueryClient();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: async (params: { username: string; password: string }) => {
      try {
        await internalApi.authenticateRaw(params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          redirect: 'manual',
        });
      } catch (error) {
        // Fetch exposes manual redirects as opaque responses (status 0).
        if (!(error instanceof Response && error.type === 'opaqueredirect'))
          throw error;
      }
      const info = await loadAppInfo();
      if (info.redirect) throw new Response(null, { status: 401 });
      client.removeQueries({ queryKey: ['userInfo'] });
      client.setQueryData(['app', 'info'], info);
    },
  });
}

export function useAppInfo() {
  return useSuspenseQuery({
    queryKey: ['app', 'info'],
    queryFn: loadAppInfo,
  });
}

export function useAppConfig() {
  return useSuspenseQuery({
    queryKey: ['app', 'config'],
    queryFn: () => appConfig.getCurrentConfig(),
  });
}

function aggregateClusters(
  cluster: ApplicationConfigPropertiesKafkaClusters,
  existingConfig: ApplicationConfig,
  initialName?: string,
  deleteCluster?: boolean
): ApplicationConfigPropertiesKafkaClusters[] {
  const existingClusters = existingConfig.properties?.kafka?.clusters || [];

  if (!initialName) {
    return [...existingClusters, cluster];
  }

  if (!deleteCluster) {
    return existingClusters.map((c) => (c.name === initialName ? cluster : c));
  }

  return existingClusters.filter((c) => c.name !== initialName);
}

export function useUpdateAppConfig({
  initialName,
  deleteCluster,
}: {
  initialName?: string;
  deleteCluster?: boolean;
}) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (cluster: ApplicationConfigPropertiesKafkaClusters) => {
      const existingConfig = await appConfig.getCurrentConfig();

      const clusters = aggregateClusters(
        cluster,
        existingConfig,
        initialName,
        deleteCluster
      );

      const config = {
        ...existingConfig,
        properties: {
          ...existingConfig.properties,
          kafka: { clusters },
        },
      };
      return appConfig.restartWithConfig({ restartRequest: { config } });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['app', 'config'] }),
  });
}

export function useAppConfigFilesUpload() {
  return useMutation({
    mutationFn: (payload: FormData) =>
      fetch('/api/config/relatedfiles', {
        method: 'POST',
        body: payload,
      }).then((res) => res.json()),
  });
}

export function useValidateAppConfig() {
  return useMutation({
    mutationFn: (config: ApplicationConfigPropertiesKafkaClusters) =>
      appConfig.validateConfig({
        applicationConfig: { properties: { kafka: { clusters: [config] } } },
      }),
  });
}
