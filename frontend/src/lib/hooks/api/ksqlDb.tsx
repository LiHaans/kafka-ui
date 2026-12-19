import { ksqlDbApiClient as api } from 'lib/api';
import { useMutation, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { ClusterName } from 'lib/interfaces/cluster';
import { BASE_PARAMS } from 'lib/constants';
import React from 'react';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import {
  apiFetch,
  ServerResponse,
  showAlert,
  showSuccessAlert,
} from 'lib/errorHandling';
import {
  ExecuteKsqlRequest,
  KsqlResponse,
  KsqlStreamDescription,
  KsqlTableDescription,
  KsqlTableResponse,
} from 'generated-sources';
import { StopLoading } from 'components/Topics/Topic/Messages/Messages.styled';
import toast from 'react-hot-toast';

export function useKsqlTables(
  clusterName: ClusterName,
  options?: Omit<
    UseQueryOptions<KsqlTableDescription[], ServerResponse>,
    'queryKey' | 'queryFn'
  >
) {
  return useQuery<KsqlTableDescription[], ServerResponse>({
    queryKey: ['clusters', clusterName, 'ksqlDb', 'tables'],
    queryFn: () => apiFetch(() => api.listTables({ clusterName })),
    ...options,
  });
}

export function useKsqlStreams(
  clusterName: ClusterName,
  options?: Omit<
    UseQueryOptions<KsqlStreamDescription[], ServerResponse>,
    'queryKey' | 'queryFn'
  >
) {
  return useQuery<KsqlStreamDescription[], ServerResponse>({
    queryKey: ['clusters', clusterName, 'ksqlDb', 'streams'],
    queryFn: () => apiFetch(() => api.listStreams({ clusterName })),
    ...options,
  });
}

export function useExecuteKsqlkDbQueryMutation() {
  return useMutation({
    mutationFn: (props: ExecuteKsqlRequest) => api.executeKsql(props),
  });
}

type UseKsqlkDbSSEProps = {
  pipeId: string | false;
  clusterName: ClusterName;
};

export const useKsqlkDbSSE = ({ clusterName, pipeId }: UseKsqlkDbSSEProps) => {
  const [data, setData] = React.useState<KsqlTableResponse>();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);

  React.useEffect(() => {
    const abortController = new AbortController();
    const fetchData = async () => {
      setIsFetching(true);
      const url = `${BASE_PARAMS.basePath}/api/clusters/${encodeURIComponent(
        clusterName
      )}/ksql/response`;
      await fetchEventSource(
        `${url}?${new URLSearchParams({ pipeId: pipeId || '' }).toString()}`,
        {
          method: 'GET',
          signal: abortController.signal,
          openWhenHidden: true,
          async onopen(response) {
            if (
              !response.ok ||
              response.headers?.get('content-type')?.includes('text/html')
            )
              throw response;
            setData(undefined);
          },
          onmessage(event) {
            const { table }: KsqlResponse = JSON.parse(event.data);
            if (!table) {
              return;
            }
            switch (table?.header) {
              case 'Execution error': {
                showAlert('error', {
                  title: '查询失败',
                  message: '请检查 KSQL 语句和访问权限',
                  id: `${url}-executionError`,
                });
                break;
              }
              case 'Schema':
                setData(table);
                break;
              case 'Row':
                setData((state) => ({
                  header: state?.header,
                  columnNames: state?.columnNames,
                  values: [...(state?.values || []), ...(table?.values || [])],
                }));
                break;
              case 'Query Result':
                showSuccessAlert({
                  id: `${url}-querySuccess`,
                  title: '查询成功',
                  message: '',
                });
                break;
              case 'Source Description':
              case 'properties':
              default:
                setData(table);
                break;
            }
          },
          onclose() {
            setIsFetching(false);
          },
          onerror(err) {
            setIsFetching(false);
            throw err;
          },
        }
      );
    };

    const abortFetchData = () => {
      setIsFetching(false);
      if (pipeId) abortController.abort();
    };
    if (pipeId) {
      toast.promise(
        fetchData(),
        {
          loading: (
            <>
              <div>正在读取查询结果…</div>
              &nbsp;
              <StopLoading onClick={abortFetchData}>中止</StopLoading>
            </>
          ),
          success: '查询已结束',
          error: '操作失败，请稍后重试。',
        },
        {
          id: 'messages',
          success: { duration: 20 },
        }
      );
    }

    return abortFetchData;
  }, [pipeId, clusterName]);

  return { data, isFetching };
};
