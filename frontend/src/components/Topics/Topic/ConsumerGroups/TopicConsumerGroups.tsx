import React, { useEffect, useRef, useState } from 'react';
import { clusterConsumerGroupsPath, RouteParamsClusterTopic } from 'lib/paths';
import { ConsumerGroup } from 'generated-sources';
import useAppParams from 'lib/hooks/useAppParams';
import { useTopicConsumerGroups } from 'lib/hooks/api/topics';
import { ColumnDef } from '@tanstack/react-table';
import Table, { LinkCell, TagCell } from 'components/common/NewTable';
import Search from 'components/common/Search/Search';
import { RefreshRateSelect } from 'components/common/RefreshRateSelect/RefreshRateSelect';
import { useLocalStorage } from 'lib/hooks/useLocalStorage';
import {
  computeLagTrends,
  LagTrend,
  LagTrendComponent,
} from 'lib/consumerGroups';
import { useGetConsumerGroupsLag } from 'lib/hooks/api/consumers';

import * as S from './TopicConsumerGroups.styled';

const TopicConsumerGroups: React.FC = () => {
  const [keyword, setKeyword] = React.useState('');
  const { clusterName, topicName } = useAppParams<RouteParamsClusterTopic>();

  const { data = [] } = useTopicConsumerGroups({
    clusterName,
    topicName,
  });

  const consumerGroups = React.useMemo(
    () =>
      data.filter(
        (item) => item.groupId.toLowerCase().indexOf(keyword.toLowerCase()) > -1
      ),
    [data, keyword]
  );

  const [pollingIntervalSec] = useLocalStorage('topics-refresh-rate', 0);
  const prevLagRef = useRef<Record<string, number | undefined>>({});
  const [lagTrends, setLagTrends] = useState<Record<string, LagTrend>>({});

  const { data: consumerGroupsLag, isSuccess } = useGetConsumerGroupsLag({
    clusterName,
    ids: consumerGroups.map((cg) => cg.groupId),
    pollingIntervalSec,
  });

  useEffect(() => {
    if (isSuccess && !!consumerGroupsLag) {
      const nextTrends = computeLagTrends(
        prevLagRef.current,
        consumerGroupsLag.consumerGroups ?? {},
        (cg) => cg?.topics?.[topicName],
        pollingIntervalSec > 0
      );

      setLagTrends(nextTrends);
    }
  }, [consumerGroupsLag, isSuccess, pollingIntervalSec, topicName]);

  useEffect(() => {
    prevLagRef.current = {};
    setLagTrends({});
  }, [clusterName, topicName]);

  const columns: ColumnDef<ConsumerGroup>[] = [
    {
      header: '消费组 ID',
      accessorKey: 'groupId',
      enableSorting: false,
      // eslint-disable-next-line react/no-unstable-nested-components
      cell: ({ row }) => (
        <LinkCell
          value={row.original.groupId}
          to={`${clusterConsumerGroupsPath(clusterName)}/${
            row.original.groupId
          }`}
        />
      ),
      meta: { help: 'groupId' },
    },
    {
      header: '活跃消费者',
      accessorKey: 'members',
      enableSorting: false,
      meta: { help: 'members' },
    },
    {
      header: '消费 Lag',
      accessorKey: 'consumerLag',
      enableSorting: false,
      // eslint-disable-next-line react/no-unstable-nested-components
      cell: ({ row }) => {
        const { groupId } = row.original;
        const lag =
          consumerGroupsLag?.consumerGroups?.[groupId]?.topics?.[topicName];
        const trend = lagTrends[groupId];

        return <LagTrendComponent trend={trend} lag={lag} />;
      },
      meta: { help: 'consumerLag' },
    },
    {
      header: '协调器',
      accessorKey: 'coordinator',
      enableSorting: false,
      cell: ({ getValue }) => {
        const coordinator = getValue<ConsumerGroup['coordinator']>();
        if (coordinator === undefined) {
          return 0;
        }
        return coordinator.id;
      },
      meta: { help: 'coordinator' },
    },
    {
      header: '状态',
      accessorKey: 'state',
      enableSorting: false,
      cell: TagCell,
      meta: { help: 'state' },
    },
  ];

  return (
    <>
      <S.SearchWrapper>
        <Search
          onChange={setKeyword}
          placeholder="按消费者名称搜索"
          value={keyword}
        />

        <RefreshRateSelect storageKey="topics-refresh-rate" />
      </S.SearchWrapper>
      <Table
        columns={columns}
        data={consumerGroups}
        enableSorting
        emptyMessage="暂无活跃消费组"
      />
    </>
  );
};

export default TopicConsumerGroups;
