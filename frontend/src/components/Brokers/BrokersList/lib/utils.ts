import { Broker, BrokerDiskUsage } from 'generated-sources';
import * as Cell from 'components/Brokers/BrokersList/TableCells/TableCells';
import { createColumnHelper } from '@tanstack/react-table';
import { keyBy } from 'lib/functions/keyBy';
import SkewHeader from 'components/Brokers/BrokersList/SkewHeader/SkewHeader';
import BreakableTextCell from 'components/common/NewTable/BreakableTextCell';
import { formatBytes } from 'components/common/BytesFormatted/utils';

import { BrokersTableRow } from './types';
import { NA, NA_DISK_USAGE } from './constants';

type GetBrokersTableRowsParams = {
  brokers: Broker[] | undefined;
  diskUsage: BrokerDiskUsage[] | undefined;
  activeControllers: number | undefined;
  onlinePartitionCount: number | undefined;
  offlinePartitionCount: number | undefined;
};

export const getBrokersTableRows = ({
  brokers = [],
  diskUsage = [],
  activeControllers,
}: GetBrokersTableRowsParams): BrokersTableRow[] => {
  if (!brokers || brokers.length === 0) {
    return [];
  }

  const diskUsageByBroker = keyBy(diskUsage, 'brokerId');

  return brokers.map((broker) => {
    const diskUse = diskUsageByBroker[broker.id] || NA_DISK_USAGE;

    return {
      brokerId: broker.id,
      size: diskUse.segmentSize,
      count: diskUse.segmentCount,
      port: broker.port,
      host: broker.host,
      partitionsLeader: broker.partitionsLeader,
      leadersSkew: broker.leadersSkew,
      replicas: broker.partitions,
      inSyncReplicas: broker.inSyncPartitions,
      replicasSkew: broker.partitionsSkew,
      activeControllers,
    };
  });
};

export const getBrokersTableColumns = () => {
  const columnHelper = createColumnHelper<BrokersTableRow>();

  return [
    columnHelper.accessor('brokerId', {
      header: 'Broker ID',
      cell: Cell.BrokerId,
      meta: {
        csvFn: (row) => {
          const isActive = row.activeControllers === row.brokerId;

          return `${row.brokerId} ${isActive ? '(Active)' : ''}`;
        },
      },
    }),
    columnHelper.accessor('size', {
      header: '磁盘使用量',
      cell: Cell.DiscUsage,
      meta: {
        csv: 'Disk usage',
        csvFn: (row) => {
          if (row.size === undefined) return NA;

          return `${formatBytes(row.size, 2).replace('字节', 'Bytes')}, ${row.count} segment(s)`;
        },
      },
    }),
    columnHelper.accessor('inSyncReplicas', {
      header: '同步副本',
      cell: Cell.InSyncReplicas,
      meta: {
        csv: 'In Sync Replicas',
        csvFn: (row) => String(row.inSyncReplicas),
      },
    }),
    columnHelper.accessor('replicas', {
      header: '副本',
      cell: Cell.Replicas,
      meta: { csv: 'Replicas', csvFn: (row) => row.replicas?.toString() || '' },
    }),
    columnHelper.accessor('replicasSkew', {
      header: SkewHeader,
      meta: {
        csv: 'Replicas skew',
        csvFn: (row) => Cell.getSkewValue(row.replicasSkew),
      },
      cell: Cell.Skew,
    }),
    columnHelper.accessor('partitionsLeader', {
      meta: { csv: 'Leaders' },
      header: 'Leader 数量',
    }),
    columnHelper.accessor('leadersSkew', {
      header: 'Leader 分布偏差',
      cell: Cell.Skew,
      meta: {
        csv: 'Leaders skew',
        csvFn: (row) => Cell.getSkewValue(row.leadersSkew),
      },
    }),
    columnHelper.accessor('port', { meta: { csv: 'Port' }, header: '端口' }),
    columnHelper.accessor('host', { header: 'Host', cell: BreakableTextCell }),
  ];
};
