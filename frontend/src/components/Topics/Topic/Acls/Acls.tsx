import React from 'react';
import AclsTable from 'components/ACLPage/Table/Table';
import { topicColumns } from 'components/ACLPage/Table/TableCells';
import { useTopicAcls } from 'lib/hooks/api/topics';
import useAppParams from 'lib/hooks/useAppParams';
import { RouteParamsClusterTopic } from 'lib/paths';
import PageLoader from 'components/common/PageLoader/PageLoader';

const Acls = () => {
  const { topicName, clusterName } = useAppParams<RouteParamsClusterTopic>();
  const { data, isPending, isError, refetch } = useTopicAcls(
    { clusterName, topicName },
    { meta: { inlineError: true } }
  );
  const columns = React.useMemo(() => topicColumns(clusterName), [clusterName]);
  if (isPending) return <PageLoader />;
  if (isError)
    return (
      <p role="alert">
        无法读取 Topic 授权规则。
        <button type="button" onClick={() => refetch()}>
          重试
        </button>
      </p>
    );
  return <AclsTable acls={data} columns={columns} />;
};

export default Acls;
