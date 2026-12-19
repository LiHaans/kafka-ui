import { ColumnDef } from '@tanstack/react-table';
import { FullConnectorInfo } from 'generated-sources';
import BreakableTextCell from 'components/common/NewTable/BreakableTextCell';
import { TagCell } from 'components/common/NewTable';

import { KafkaConnectLinkCell } from './cells/KafkaConnectLinkCell';
import TopicsCell from './cells/TopicsCell';
import RunningTasksCell, {
  getRunningTasksCountText,
} from './cells/RunningTasksCell';
import ActionsCell from './cells/ActionsCell';
import ConsumerGroupCell from './cells/ConsumerGroupCell';

export const connectorsColumns: ColumnDef<FullConnectorInfo, string>[] = [
  {
    meta: { csv: 'Name' },
    header: '名称',
    accessorKey: 'name',
    cell: KafkaConnectLinkCell,
    enableResizing: true,
  },
  {
    header: 'Connect',
    accessorKey: 'connect',
    cell: BreakableTextCell,
    filterFn: 'includesSome',
    meta: { filterVariant: 'multi-select' },
    enableResizing: true,
  },
  {
    header: '类型',
    accessorKey: 'type',
    meta: { csv: 'Type', filterVariant: 'multi-select' },
    filterFn: 'arrIncludesSome',
    size: 120,
  },
  {
    header: '插件',
    accessorKey: 'connectorClass',
    cell: BreakableTextCell,
    meta: { csv: 'Plugin', filterVariant: 'multi-select' },
    filterFn: 'arrIncludesSome',
    enableResizing: true,
  },
  {
    header: 'Topic 列表',
    accessorKey: 'topics',
    cell: TopicsCell,
    enableColumnFilter: true,
    meta: {
      csv: 'Topics',
      filterVariant: 'multi-select',
      csvFn: (row) => (row.topics ? row.topics.join(', ') : '-'),
    },
    filterFn: 'arrIncludesSome',
    enableResizing: true,
  },
  {
    header: '状态',
    accessorKey: 'status.state',
    cell: TagCell,
    meta: {
      csv: 'Status',
      filterVariant: 'multi-select',
      csvFn: (row) => row.status.state,
    },
    filterFn: 'arrIncludesSome',
  },
  {
    header: '消费组（Consumer Group）',
    accessorKey: 'consumer',
    cell: ConsumerGroupCell,
    enableColumnFilter: true,
    meta: {
      csv: 'Consumers',
      filterVariant: 'text',
      csvFn: (row) => row.consumer || '-',
    },
    filterFn: 'includesString',
    enableResizing: true,
  },
  {
    id: 'running_task',
    accessorKey: 'tasksCount',
    header: '运行中的任务',
    cell: RunningTasksCell,
    size: 120,
    meta: {
      csv: 'Running Tasks',
      csvFn: (row) => getRunningTasksCountText(row).text,
    },
  },
  {
    header: '',
    id: 'action',
    cell: ActionsCell,
    size: 60,
  },
];
