import React from 'react';
import { TopicAnalysisStats } from 'generated-sources';
import { ColumnDef } from '@tanstack/react-table';
import Table from 'components/common/NewTable';

import PartitionInfoRow from './PartitionInfoRow';

const PartitionTable: React.FC<{ data: TopicAnalysisStats[] }> = ({ data }) => {
  const columns = React.useMemo<ColumnDef<TopicAnalysisStats>[]>(
    () => [
      {
        header: '分区 ID',
        accessorKey: 'partition',
      },
      {
        header: '消息总数',
        accessorKey: 'totalMsgs',
      },
      {
        header: '最小 Offset',
        accessorKey: 'minOffset',
      },
      { header: '最大 Offset', accessorKey: 'maxOffset' },
    ],
    []
  );

  return (
    <Table
      data={data}
      columns={columns}
      getRowCanExpand={() => true}
      renderSubComponent={PartitionInfoRow}
      enableSorting
    />
  );
};

export default PartitionTable;
