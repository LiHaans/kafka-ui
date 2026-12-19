import { useQuery } from '@tanstack/react-query';
import { aclApiClient as api, clustersApiClient } from 'lib/api';
import { ClusterFeaturesEnum, ServerStatus } from 'generated-sources';
import type { KafkaAcl } from 'generated-sources';

const options = (): RequestInit => ({
  cache: 'no-store',
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
});
const check = (response: Response) => {
  if (
    response.redirected ||
    /\/login(?:[?#]|$)/.test(response.url) ||
    response.headers.get('content-type')?.includes('text/html')
  )
    throw new Error('登录已失效');
};
export async function checkEditCapability(clusterName: string) {
  const clusters = await clustersApiClient
    .getClusters(options())
    .catch(() => undefined);
  const cluster = clusters?.find((item) => item.name === clusterName);
  if (
    !cluster ||
    cluster.status !== ServerStatus.ONLINE ||
    cluster.readOnly ||
    !cluster.features?.includes(ClusterFeaturesEnum.KAFKA_ACL_EDIT)
  )
    throw Error(
      '无法确认集群在线且可编辑，已停止提交。请刷新集群状态和登录信息。'
    );
}

export const transport = {
  read: async (clusterName: string) => {
    const response = await api.listAclsRaw({ clusterName }, options());
    check(response.raw);
    const items = await response.value();
    if (
      !Array.isArray(items) ||
      items.some(
        (item) =>
          !item ||
          [
            item.resourceName,
            item.resourceType,
            item.principal,
            item.host,
            item.operation,
            item.permission,
            item.namePatternType,
          ].some((value) => typeof value !== 'string')
      )
    )
      throw new Error('未返回 ACL 列表');
    return items;
  },
  write: async (clusterName: string, kafkaAcl: KafkaAcl, remove: boolean) => {
    const args = { clusterName, kafkaAcl };
    const result = remove
      ? await api.deleteAclRaw(args, options())
      : await api.createAclRaw(args, options());
    check(result.raw);
  },
};

export const aclKey = (clusterName: string) => [
  'clusters',
  clusterName,
  'acls',
];
export function useAcls({ clusterName }: { clusterName: string }) {
  return useQuery({
    queryKey: aclKey(clusterName),
    queryFn: () => transport.read(clusterName),
    retry: false,
    refetchOnWindowFocus: false,
    meta: { inlineError: true },
  });
}
