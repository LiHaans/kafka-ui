import React, { useMemo, useState } from 'react';
import {
  dangerous,
  overlaps,
  Plan,
  risks,
} from 'components/ACLPage/lib/changes';
import { indexBy, key } from 'components/ACLPage/lib/bindings';
import type { Outcome } from 'components/ACLPage/lib/apply';

import { Effect, Help, label, Resource, Pager } from './shared';

type Props = {
  plan: Plan;
  clusterName: string;
  busy: boolean;
  result?: Outcome[];
  error: string;
  back: () => void;
  submit: () => void;
  finish: () => void;
  canEdit: boolean;
};

export default function Preview({
  plan,
  clusterName,
  busy,
  result,
  error,
  back,
  submit,
  finish,
  canEdit,
}: Props) {
  const [confirmation, setConfirmation] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const highRisk = dangerous(plan);
  const { add, remove, skip, base } = plan;
  const records = useMemo(() => {
    const deleted = new Set(remove.map(key));
    const retained = [...base.filter((a) => !deleted.has(key(a))), ...add];
    // Limit comparisons to the same principal or the wildcard. A wildcard change spans all principals.
    const byPrincipal = indexBy(retained, (a) => a.principal);
    const wildcards = byPrincipal.get('User:*') ?? [];
    const outcomes = new Map(result?.map((item) => [key(item.acl), item]));
    return [...add, ...remove, ...skip]
      .map((item, i) => {
        const deleting = i >= add.length;
        const unchanged = i >= add.length + remove.length;
        const action = deleting ? '删除' : '新增';
        const candidates = () =>
          item.principal === 'User:*'
            ? retained
            : [...(byPrincipal.get(item.principal) ?? []), ...wildcards];
        const conflicts = unchanged
          ? []
          : candidates().filter((a) => overlaps(item, a));
        const conflict =
          conflicts.find((a) => a.permission === 'DENY') ?? conflicts[0];
        return {
          item,
          action: unchanged ? '保留' : action,
          warning: unchanged ? '' : risks(item, deleting).join('、'),
          conflict,
          overlapCount: conflicts.length,
          outcome: outcomes.get(key(item)),
        };
      })
      .sort(
        (a, b) =>
          Number(a.action === '保留') - Number(b.action === '保留') ||
          a.item.principal.localeCompare(b.item.principal, 'zh-CN')
      );
  }, [plan, result]);
  const filters = ['', '新增', '删除', '保留', '重叠'];
  const rows = records.filter(
    (r) => !filter || r.action === filter || (filter === '重叠' && r.conflict)
  );
  const verified = result?.filter((o) => o.status === '已核对').length;
  return (
    <>
      <section className="panel preview">
        <div className="bar padded">
          <h2>{result ? '提交结果' : '变更预览'}</h2>
          <div className="row">
            <span className="good">新增 {add.length}</span>
            <span className="bad">删除 {remove.length}</span>
            <span className="sub">保留 {skip.length}</span>
          </div>
        </div>
        {result && (
          <div
            role="status"
            className={
              verified === result.length ? 'notice success' : 'notice warning'
            }
          >
            已核对 {verified} / {result.length} 条。
            {verified !== result.length &&
              '请刷新核对实际状态，再对未达成项重新预览。'}
          </div>
        )}
        {!result && !!add.length && !!remove.length && (
          <div className="notice warning">
            先新增并回查，再删除旧规则。新旧权限可能短暂并存。如不能接受，请先单独撤销再授权。
          </div>
        )}
        <div className="row inset filters">
          {filters.map((f) => (
            <button
              type="button"
              className="btn small"
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                setPage(0);
                setFilter(f);
              }}
            >
              {f || '全部'}{' '}
              <span>
                {f === '重叠'
                  ? records.filter((r) => r.conflict).length
                  : records.filter((r) => !f || r.action === f).length}
              </span>
            </button>
          ))}
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>变更</th>
                <th>主体</th>
                <th>资源 / 匹配方式</th>
                <th>来源</th>
                <th>操作</th>
                <th>效果</th>
                <th>{result ? '核对结果' : '影响范围'}</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .slice(page * 12, (page + 1) * 12)
                .map(
                  ({
                    item,
                    action,
                    conflict,
                    overlapCount,
                    warning,
                    outcome,
                  }) => (
                    <tr key={key(item)}>
                      <td>
                        <span className="change" data-action={action}>
                          {action}
                        </span>
                      </td>
                      <td>{item.principal}</td>
                      <td>
                        <Resource item={item} />
                      </td>
                      <td>{item.host === '*' ? '全部 (*)' : item.host}</td>
                      <td>
                        {label(item.operation)}
                        <Help type={item.resourceType} param={item.operation} />
                        <div className="sub">{item.operation}</div>
                      </td>
                      <td>
                        <Effect value={item.permission} />
                      </td>
                      <td>
                        {result ? (
                          <>
                            <strong
                              className={
                                outcome && outcome.status !== '已核对'
                                  ? 'bad'
                                  : 'good'
                              }
                            >
                              {outcome?.status ?? '无需变更'}
                            </strong>
                            <div className="sub">{outcome?.reason}</div>
                          </>
                        ) : (
                          <>
                            {warning || '—'}
                            {conflict && (
                              <div
                                className={
                                  conflict.permission === 'DENY' ? 'bad' : 'sub'
                                }
                              >
                                可能重叠 {overlapCount} 条，包括{' '}
                                {conflict.principal} 的 {conflict.resourceName}
                                （{conflict.host}）{label(conflict.permission)}{' '}
                                {label(conflict.operation)}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  )
                )}
            </tbody>
          </table>
        </div>
        {!rows.length && <p className="empty">没有符合条件的规则</p>}
        <Pager page={page} setPage={setPage} total={rows.length} />
      </section>
      {highRisk && !result && (
        <div className="notice warning">
          <label>
            此变更可能影响管理连接或扩大访问范围。请输入集群名{' '}
            <strong>{clusterName}</strong> 确认。
            <input
              aria-label="确认集群名"
              value={confirmation}
              disabled={busy}
              autoComplete="off"
              onChange={(e) => setConfirmation(e.target.value)}
            />
          </label>
        </div>
      )}
      {error && (
        <div role="alert" className="notice warning drift">
          {error}
        </div>
      )}
      <div className="bar footer">
        {result ? (
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={finish}
          >
            返回授权列表
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={back}
            >
              返回修改
            </button>
            {(filter || rows.length > 12) && (
              <span className="sub">
                当前仅显示部分规则，确认将提交全部变更。
              </span>
            )}
            <button
              type="button"
              className={`btn ${remove.length ? 'destructive' : 'primary'}`}
              disabled={
                !canEdit ||
                busy ||
                !!error ||
                (!add.length && !remove.length) ||
                (highRisk && confirmation !== clusterName)
              }
              onClick={submit}
            >
              {busy
                ? '正在提交并核对…'
                : `确认新增 ${add.length} 条，删除 ${remove.length} 条`}
            </button>
          </>
        )}
      </div>
    </>
  );
}
