import React, { useMemo } from 'react';
import PageHeading from 'components/common/PageHeading/PageHeading';
import * as Metrics from 'components/common/Metrics';
import { Tag } from 'components/common/Tag/Tag.styled';
import Switch from 'components/common/Switch/Switch';
import { useClusters } from 'lib/hooks/api/clusters';
import { Cluster, ResourceType, ServerStatus } from 'generated-sources';
import { ColumnDef, Row } from '@tanstack/react-table';
import Table, { SizeCell } from 'components/common/NewTable';
import useBoolean from 'lib/hooks/useBoolean';
import { clusterBrokersPath, clusterNewConfigPath } from 'lib/paths';
import { GlobalSettingsContext } from 'components/contexts/GlobalSettingsContext';
import { ActionCanButton } from 'components/common/ActionComponent';
import { useGetUserInfo } from 'lib/hooks/api/roles';
import { useLocalStoragePersister } from 'components/common/NewTable/ColumnResizer/lib';
import { useNavigate } from 'react-router-dom';

import * as S from './Dashboard.styled';
import ClusterName from './ClusterName';
import ClusterTableActionsCell from './ClusterTableActionsCell';

const Dashboard: React.FC = () => {
  const { data } = useGetUserInfo();
  const navigate = useNavigate();
  const clusters = useClusters();
  const { value: showOfflineOnly, toggle } = useBoolean(false);
  const appInfo = React.useContext(GlobalSettingsContext);

  const config = React.useMemo(() => {
    const clusterList = clusters.data || [];
    const offlineClusters = clusterList.filter(
      ({ status }) => status === ServerStatus.OFFLINE
    );
    return {
      list: showOfflineOnly ? offlineClusters : clusterList,
      online: clusterList.length - offlineClusters.length,
      offline: offlineClusters.length,
    };
  }, [clusters, showOfflineOnly]);

  const columns = React.useMemo<ColumnDef<Cluster>[]>(() => {
    const initialColumns: ColumnDef<Cluster>[] = [
      {
        header: '集群名称',
        accessorKey: 'name',
        cell: ClusterName,
        meta: { width: '100%' },
        enableResizing: true,
      },
      { header: '版本', accessorKey: 'version', size: 100 },
      {
        header: 'Broker 数量',
        accessorKey: 'brokerCount',
        size: 120,
      },
      {
        header: '分区数',
        accessorKey: 'onlinePartitionCount',
        size: 100,
      },
      { header: 'Topic 数量', accessorKey: 'topicCount', size: 80 },
      {
        header: '生产速率',
        accessorKey: 'bytesInPerSec',
        cell: SizeCell,
        size: 100,
      },
      {
        header: '消费速率',
        accessorKey: 'bytesOutPerSec',
        cell: SizeCell,
        size: 116,
      },
    ];

    if (appInfo.hasDynamicConfig) {
      initialColumns.push({
        header: '',
        id: 'actions',
        cell: ClusterTableActionsCell,
        size: 140,
      });
    }

    return initialColumns;
  }, []);

  const hasPermissions = useMemo(() => {
    if (!data?.rbacEnabled) return true;
    return !!data?.userInfo?.permissions.some(
      (permission) => permission.resource === ResourceType.APPLICATIONCONFIG
    );
  }, [data]);

  const columnSizingPersister = useLocalStoragePersister('Dashboard');

  const onRowClick = (row: Row<Cluster>) => {
    navigate(clusterBrokersPath(row.original.name));
  };

  return (
    <>
      <PageHeading text="集群概览" />
      <Metrics.Wrapper>
        <Metrics.Section>
          <Metrics.Indicator label={<Tag color="green">在线</Tag>}>
            <span>{config.online || 0}</span>{' '}
            <Metrics.LightText>个集群</Metrics.LightText>
          </Metrics.Indicator>
          <Metrics.Indicator label={<Tag color="gray">离线</Tag>}>
            <span>{config.offline || 0}</span>{' '}
            <Metrics.LightText>个集群</Metrics.LightText>
          </Metrics.Indicator>
        </Metrics.Section>
      </Metrics.Wrapper>
      <S.Toolbar>
        <div>
          <Switch
            name="switchRoundedDefault"
            checked={showOfflineOnly}
            onChange={toggle}
          />
          <label>仅显示离线集群</label>
        </div>
        {appInfo.hasDynamicConfig && (
          <ActionCanButton
            buttonType="primary"
            buttonSize="M"
            to={clusterNewConfigPath}
            canDoAction={hasPermissions}
          >
            配置新集群
          </ActionCanButton>
        )}
      </S.Toolbar>
      <Table
        onRowClick={onRowClick}
        columns={columns}
        data={config?.list}
        enableSorting
        enableColumnResizing
        columnSizingPersister={columnSizingPersister}
        emptyMessage={clusters.isFetched ? '暂无集群' : '加载中…'}
      />
    </>
  );
};

export default Dashboard;
