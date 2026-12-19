import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { topicsApiClient, consumerGroupsApiClient } from 'lib/api';
import {
  blank,
  lines,
  Row,
  supportsUser,
} from 'components/ACLPage/lib/bindings';
import { operations } from 'components/ACLPage/lib/operations';

import RecordInput from './RecordInput';
import { Help, Pager, resources, label, Icon } from './shared';

function Picker({
  clusterName,
  row,
  change,
}: {
  clusterName: string;
  row: Row;
  change: (patch: Partial<Row>) => void;
}) {
  const [input, setInput] = useState('');
  const [page, setPage] = useState(0);
  const [search] = useDebounce(input, 250);
  const params = { clusterName, page: page + 1, perPage: 12, search };
  const { data, isFetching, isError } = useQuery({
    queryKey: ['clusters', clusterName, 'aclOptions', row.type, params],
    queryFn: async ({ signal }) => {
      if (row.type === 'TOPIC') {
        const result = await topicsApiClient.getTopics(params, { signal });
        return {
          names: result.topics?.map((t) => t.name),
          total: result.pageCount,
        };
      }
      const result = await consumerGroupsApiClient.getConsumerGroupsPage(
        params,
        { signal }
      );
      return {
        names: result.consumerGroups?.map((g) => g.groupId),
        total: result.pageCount,
      };
    },
    retry: false,
    meta: { inlineError: true },
  });
  const selected = lines(row.names);
  return (
    <div className="picker">
      <input
        type="search"
        aria-label="搜索已有资源"
        placeholder="搜索已有资源"
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setPage(0);
        }}
      />
      {isFetching && <p role="status">正在查询…</p>}
      {isError && <p role="alert">无法查询资源，可手动输入名称。</p>}
      <div className="chips">
        {data?.names?.map((name) => (
          <button
            type="button"
            className="btn small"
            aria-pressed={selected.includes(name)}
            key={name}
            onClick={() =>
              change({
                names: (selected.includes(name)
                  ? selected.filter((s) => s !== name)
                  : [...selected, name]
                ).join('\n'),
              })
            }
          >
            {name}
          </button>
        ))}
      </div>
      {data && !data.names?.length && <p>没有匹配的资源</p>}
      <Pager page={page} total={(data?.total ?? 0) * 12} setPage={setPage} />
    </div>
  );
}

type Props = {
  row: Row & { id: number };
  clearing: boolean;
  index: number;
  clusterName: string;
  version?: string;
  change: (id: number, patch: Partial<Row>) => void;
  remove: (id: number) => void;
  duplicate: (id: number) => void;
};
function RuleEditor({
  row,
  index,
  clearing,
  clusterName,
  version,
  change: update,
  remove,
  duplicate,
}: Props) {
  const change = (patch: Partial<Row>) => update(row.id, patch);
  const [collapsed, setCollapsed] = useState(false);
  const [choose, setChoose] = useState(false);
  const cluster = row.type === 'CLUSTER';
  const all = row.ops.includes('ALL');
  const available = operations[row.type];
  const selected = available.every((op) => row.ops.includes(op));
  const toggle = (op: string) => {
    if (row.ops.includes(op)) change({ ops: row.ops.filter((o) => o !== op) });
    else
      change({
        ops: op === 'ALL' ? [op] : [...row.ops.filter((o) => o !== 'ALL'), op],
      });
  };
  return (
    <section className="panel rule" data-effect={row.effect}>
      <div className="bar">
        <button
          type="button"
          className="rule-heading"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name="next" size={16} />
          <span className="rule-index">{index + 1}</span>
          <strong>{label(row.type)}</strong>
          <span className="sub">
            {lines(row.names).length} 个
            {row.pattern === 'PREFIXED' ? '前缀' : '名称'} · {label(row.effect)}{' '}
            {row.ops.length} 项
          </span>
        </button>
        <div className="row">
          <button
            type="button"
            className="link"
            onClick={() => duplicate(row.id)}
          >
            复制到其他来源
          </button>
          <button
            type="button"
            className="link bad"
            onClick={() => remove(row.id)}
          >
            移除资源行
          </button>
        </div>
      </div>
      {clearing && (
        <p className="notice warning">
          已清空操作，保存后将撤销此行权限。其他行保留的规则不受影响。
        </p>
      )}
      {!collapsed && (
        <>
          <div className="fields">
            <div>
              <label>资源类型</label>
              <Help param={row.type} />
              <select
                aria-label="资源类型"
                value={row.type}
                onChange={(e) => {
                  setChoose(false);
                  change({
                    ...blank(e.target.value),
                    host: row.host,
                    effect: row.effect,
                  });
                }}
              >
                {resources
                  .filter((r) => r !== 'USER' || supportsUser(version))
                  .map((r) => (
                    <option value={r} key={r}>
                      {label(r)}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label>匹配方式</label>
              <Help param={row.pattern === 'WILDCARD' ? '*' : row.pattern} />
              <select
                aria-label="匹配方式"
                value={row.pattern}
                disabled={cluster}
                onChange={(e) => {
                  const pattern = e.target.value;
                  let { names } = row;
                  if (pattern === 'WILDCARD') names = '*';
                  else if (names === '*') names = '';
                  change({ pattern, names });
                }}
              >
                <option value="LITERAL">精确匹配</option>
                <option value="PREFIXED">前缀匹配</option>
                <option value="WILDCARD">全部资源 (*)</option>
              </select>
            </div>
            <div className="names">
              <div className="bar">
                <label>
                  {row.pattern === 'PREFIXED' ? '资源前缀' : '资源名'}
                </label>
                {['TOPIC', 'GROUP'].includes(row.type) &&
                  row.pattern === 'LITERAL' && (
                    <button
                      type="button"
                      className="link"
                      aria-expanded={choose}
                      onClick={() => setChoose(!choose)}
                    >
                      {choose ? '收起' : '选择已有资源'}
                    </button>
                  )}
              </div>
              <RecordInput
                key={row.type + row.pattern}
                label={row.pattern === 'PREFIXED' ? '资源前缀' : '资源名'}
                value={row.names}
                disabled={cluster || row.pattern === 'WILDCARD'}
                onChange={(names) => change({ names })}
              />
            </div>
            <div>
              <label>来源 IP</label>
              <Help param="Host" />
              <div className="source">
                <input
                  aria-label="来源 IP"
                  value={row.host}
                  onChange={(e) => change({ host: e.target.value })}
                  placeholder="指定 IP"
                />
                <button
                  type="button"
                  aria-pressed={row.host === '*'}
                  onClick={() => change({ host: row.host === '*' ? '' : '*' })}
                >
                  全部
                </button>
              </div>
            </div>
            <div>
              <label>效果</label>
              <Help param={row.effect} />
              <select
                className={row.effect === 'DENY' ? 'bad' : 'good'}
                aria-label="效果"
                value={row.effect}
                onChange={(e) => change({ effect: e.target.value })}
              >
                <option value="ALLOW">允许</option>
                <option value="DENY">拒绝</option>
              </select>
            </div>
          </div>
          {choose && row.pattern === 'LITERAL' && (
            <Picker clusterName={clusterName} row={row} change={change} />
          )}
          <div className="bar">
            <strong>
              操作权限{' '}
              <span className="sub">
                {all
                  ? '已选全部权限'
                  : `已选 ${row.ops.length} / ${available.length} 项`}
              </span>
            </strong>
            <button
              type="button"
              className="link"
              onClick={() => change({ ops: selected ? [] : available })}
            >
              {selected ? '清空细项' : '全选细项'}
            </button>
          </div>
          <div className={`matrix ${row.effect === 'DENY' ? 'negative' : ''}`}>
            {available.map((op) => (
              <div key={op} className={row.ops.includes(op) ? 'chosen' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={row.ops.includes(op)}
                    onChange={() => toggle(op)}
                  />
                  <span>
                    {label(op)}
                    <small>{op}</small>
                  </span>
                </label>
                <Help param={op} type={row.type} />
              </div>
            ))}
          </div>
          <div className="row sub advanced">
            <label className={all ? 'bad' : ''}>
              <input
                type="checkbox"
                checked={all}
                onChange={() => toggle('ALL')}
              />{' '}
              全部权限（ALL）
            </label>
            <Help param="ALL" />
            <span>单独生成一条规则，替代上方细项。</span>
          </div>
        </>
      )}
    </section>
  );
}
export default React.memo(RuleEditor);
