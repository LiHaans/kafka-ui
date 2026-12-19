import React from 'react';
import { Action, ResourceType } from 'generated-sources';
import useAppParams from 'lib/hooks/useAppParams';
import { useAcls } from 'lib/hooks/api/acl';
import { usePermission } from 'lib/hooks/usePermission';
import ClusterContext from 'components/contexts/ClusterContext';
import { ThemeModeContext } from 'components/contexts/ThemeModeContext';
import { buildPageTitle } from 'lib/pageTitles';
import { ClusterNameRoute } from 'lib/paths';

import { Container } from './List.styled';
import Workbench from './Workbench';

const ACList = () => {
  const { clusterName } = useAppParams<ClusterNameRoute>();
  React.useEffect(() => {
    document.title = buildPageTitle('ACL 授权', clusterName);
  }, [clusterName]);
  const query = useAcls({ clusterName });
  const { isReadOnly, hasAclEditConfigured, version } =
    React.useContext(ClusterContext);
  const allowed = usePermission(ResourceType.ACL, Action.EDIT);
  const { isDarkMode } = React.useContext(ThemeModeContext);

  return (
    <Container data-dark={isDarkMode}>
      {query.isPending && (
        <div role="status" className="loading">
          <h1>ACL 授权</h1>
          <p>正在读取授权规则…</p>
          <div />
          <div />
          <div />
        </div>
      )}
      {query.isError && (
        <div role="alert" className="notice warning">
          无法读取 ACL，请检查登录状态、集群连接和查询权限。
          <button type="button" className="btn" onClick={() => query.refetch()}>
            重试
          </button>
        </div>
      )}
      {query.data && (
        <Workbench
          key={clusterName}
          clusterName={clusterName}
          acls={query.data}
          version={version}
          canEdit={
            !!hasAclEditConfigured && allowed && !isReadOnly && !query.isError
          }
          updated={query.dataUpdatedAt}
          refreshing={query.isFetching}
          refresh={() => query.refetch()}
        />
      )}
    </Container>
  );
};
export default ACList;
