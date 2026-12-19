import React from 'react';
import { KsqlStreamDescription, KsqlTableDescription } from 'generated-sources';
import Table from 'components/common/NewTable';
import { ColumnDef } from '@tanstack/react-table';
import BreakableTextCell from 'components/common/NewTable/BreakableTextCell';

interface TableViewProps {
  fetching: boolean;
  rows: KsqlTableDescription[] | KsqlStreamDescription[];
}

const TableView: React.FC<TableViewProps> = ({ fetching, rows }) => {
  const columns = React.useMemo<
    ColumnDef<KsqlTableDescription | KsqlStreamDescription>[]
  >(
    () => [
      { header: '名称', accessorKey: 'name', cell: BreakableTextCell },
      { header: 'Topic', accessorKey: 'topic', cell: BreakableTextCell },
      { header: 'Key 格式', accessorKey: 'keyFormat' },
      { header: 'Value 格式', accessorKey: 'valueFormat' },
      {
        header: '是否启用窗口',
        accessorKey: 'isWindowed',
        cell: ({ row }) =>
          'isWindowed' in row.original ? String(row.original.isWindowed) : '-',
      },
    ],
    []
  );
  return (
    <Table
      data={rows || []}
      columns={columns}
      emptyMessage={fetching ? '加载中…' : '暂无数据'}
      enableSorting
    />
  );
};

export default TableView;
