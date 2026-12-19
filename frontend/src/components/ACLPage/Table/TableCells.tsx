import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { KafkaAcl } from 'generated-sources';
import { clusterACLPath } from 'lib/paths';
import BreakableTextCell from 'components/common/NewTable/BreakableTextCell';
import { key } from 'components/ACLPage/lib/bindings';
import { Help, label, patternLabel } from 'components/ACLPage/List/shared';

import * as S from './Table.styled';

export const topicColumns = (clusterName: string): ColumnDef<KafkaAcl>[] => [
  { header: '授权主体', accessorKey: 'principal', cell: BreakableTextCell },
  {
    header: '原始资源 / 匹配方式',
    accessorKey: 'resourceName',
    cell: ({ row: { original } }) => (
      <S.PatternCell>
        {original.resourceName}
        <S.Chip $chipType="secondary">{patternLabel(original)}</S.Chip>
        <Help
          param={original.resourceName === '*' ? '*' : original.namePatternType}
        />
      </S.PatternCell>
    ),
    filterFn: 'includesString',
    meta: { filterVariant: 'text' },
    size: 230,
  },
  {
    header: '来源 IP',
    accessorKey: 'host',
    filterFn: 'includesString',
    meta: { filterVariant: 'text' },
  },
  {
    header: '操作',
    accessorKey: 'operation',
    cell: ({ row: { original } }) => (
      <>
        {label(original.operation)}（{original.operation}）
        <Help param={original.operation} type={original.resourceType} />
      </>
    ),
    filterFn: 'arrIncludesSome',
    meta: { filterVariant: 'multi-select' },
    size: 200,
  },
  {
    header: '效果',
    accessorKey: 'permission',
    size: 100,
    cell: ({ row: { original } }) => (
      <S.Chip
        $chipType={original.permission === 'ALLOW' ? 'success' : 'danger'}
      >
        {label(original.permission)}
      </S.Chip>
    ),
  },
  {
    id: 'binding',
    cell: ({ row: { original } }) => {
      const params = new URLSearchParams({
        principal: original.principal,
        binding: key(original),
      });
      return (
        <Link to={`${clusterACLPath(clusterName)}?${params}`}>
          在 ACL 授权中查看
        </Link>
      );
    },
    size: 165,
  },
];
