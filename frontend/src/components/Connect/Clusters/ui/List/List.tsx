import React from 'react';
import { Connect } from 'generated-sources';
import Table from 'components/common/NewTable';
import useAppParams from 'lib/hooks/useAppParams';
import { ClusterName } from 'lib/interfaces/cluster';
import { useNavigate } from 'react-router-dom';
import { clusterConnectorsPath } from 'lib/paths';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { useQueryPersister } from 'components/common/NewTable/ColumnFilter';

import ConnectorsCell, { getConnectorsCountText } from './Cells/ConnectorsCell';
import NameCell from './Cells/NameCell';
import TasksCell, { getTasksCountText } from './Cells/TasksCell';

const helper = createColumnHelper<Connect>();
export const columns = [
  helper.accessor('name', {
    header: '名称',
    cell: NameCell,
    size: 600,
    meta: { csv: 'Name', filterVariant: 'text' },
    filterFn: 'includesString',
  }),
  helper.accessor('version', {
    header: '版本',
    cell: ({ getValue }) => getValue(),
    enableSorting: true,
    meta: { csv: 'Version', filterVariant: 'multi-select' },
    filterFn: 'includesSome',
  }),
  helper.accessor('connectorsCount', {
    header: '连接器',
    id: 'connectors',
    cell: (props) => <ConnectorsCell connect={props.row.original} />,
    size: 100,
    meta: {
      csv: 'Connectors',
      csvFn: (row) => getConnectorsCountText(row).text,
    },
  }),
  helper.accessor('tasksCount', {
    header: '运行中的任务',
    id: 'tasks',
    cell: (props) => <TasksCell connect={props.row.original} />,
    size: 100,
    meta: { csv: 'Running tasks', csvFn: (row) => getTasksCountText(row).text },
  }),
];

interface Props {
  connects: Connect[];
}
const List = ({ connects }: Props) => {
  const navigate = useNavigate();
  const { clusterName } = useAppParams<{ clusterName: ClusterName }>();

  const filterPersister = useQueryPersister(columns as ColumnDef<Connect>[]);
  return (
    <Table
      data={connects}
      columns={columns}
      onRowClick={({ original: { name } }) => {
        navigate(`${clusterConnectorsPath(clusterName)}?connect=${name}`);
      }}
      emptyMessage="暂无 Kafka Connect 集群"
      enableSorting
      filterPersister={filterPersister}
    />
  );
};

export default List;
