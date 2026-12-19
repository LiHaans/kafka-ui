import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { KafkaAcl } from 'generated-sources';
import { topicKeys } from 'lib/hooks/api/topics';
import { useConfirm } from 'lib/hooks/useConfirm';
import { aclKey, checkEditCapability } from 'lib/hooks/api/acl';
import { apply, Outcome } from 'components/ACLPage/lib/apply';
import { diff, Plan, MAX_CHANGES } from 'components/ACLPage/lib/changes';
import {
  blank,
  expand,
  principalsFrom,
  restore,
  Row,
} from 'components/ACLPage/lib/bindings';

import { Help, Icon, Template, templates } from './shared';
import RuleEditor from './RuleEditor';
import Preview from './Preview';

export type Draft = {
  principal: string;
  template?: Template;
  scope: KafkaAcl[];
  base: KafkaAcl[];
  revoke: boolean;
};
type Props = {
  initial: Draft;
  clusterName: string;
  version?: string;
  canEdit: boolean;
  close: (principal?: string) => void;
};

function calculate(
  initial: Draft,
  principal: string,
  rows: Row[],
  version?: string
) {
  try {
    const targets = principalsFrom(principal);
    if (!initial.revoke && !initial.scope.length && !rows.length)
      throw Error('请至少添加一行资源。');
    const desired = initial.revoke
      ? []
      : expand(targets, rows, version, initial.base.length + MAX_CHANGES);
    const plan = diff(initial.base, initial.scope, desired);
    if (plan.add.length + plan.remove.length > MAX_CHANGES)
      throw Error('每批最多变更 100 条，请按主体或资源拆分。');
    return { plan };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

export default function Editor({
  initial,
  clusterName,
  version,
  canEdit,
  close,
}: Props) {
  const client = useQueryClient();
  const confirm = useConfirm();
  const dirty = useRef(false);
  const editing = initial.scope.length > 0;
  const [principal, setPrincipal] = useState(initial.principal);
  const [template, setTemplate] = useState(initial.template);
  const [original] = useState(() => restore(initial.scope));
  const [rows, setRows] = useState(() => {
    return (initial.template?.rows ?? (editing ? original : [blank()])).map(
      (row, id) => ({
        ...row,
        id,
      })
    );
  });
  const nextId = useRef(rows.length);
  const allocateId = React.useCallback(() => {
    const id = nextId.current;
    nextId.current += 1;
    return id;
  }, []);
  const updateRow = React.useCallback((id: number, patch: Partial<Row>) => {
    dirty.current = true;
    setRows((old) => old.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);
  const removeRow = React.useCallback((id: number) => {
    dirty.current = true;
    setRows((old) => old.filter((r) => r.id !== id));
  }, []);
  const duplicateRow = React.useCallback(
    (id: number) => {
      dirty.current = true;
      const newId = allocateId();
      setRows((old) =>
        old.flatMap((row) =>
          row.id === id ? [row, { ...row, id: newId, host: '' }] : [row]
        )
      );
    },
    [allocateId]
  );
  const [preview, setPreview] = useState(initial.revoke);
  const [result, setResult] = useState<Outcome[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [validate, setValidate] = useState(false);
  const mounted = useRef(false);
  const lock = useRef(false);
  useEffect(() => {
    mounted.current = canEdit;
    return () => {
      mounted.current = false;
    };
  }, [canEdit]);
  const cancel = () => {
    if (dirty.current && !result)
      confirm('放弃未提交的授权草稿？', () => close());
    else close();
  };
  useEffect(() => {
    if (result) return undefined;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (busy || dirty.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [result, busy]);
  // Only an unchanged original target can be revoked by clearing its last operation.
  const cleared = React.useCallback(
    (row: Row & { id: number }) => {
      const old = original[row.id];
      return (
        old &&
        !row.ops.length &&
        old.type === row.type &&
        old.names === row.names &&
        old.pattern === row.pattern &&
        old.host === row.host &&
        old.effect === row.effect
      );
    },
    [original]
  );
  const { plan, error: validation } = useMemo(
    () =>
      calculate(
        initial,
        principal,
        rows.filter((row) => !cleared(row)),
        version
      ),
    [initial, principal, rows, version, cleared]
  );
  const submit = async (snapshot: Plan) => {
    if (lock.current || !mounted.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await checkEditCapability(clusterName);
      const outcomes = await apply(
        clusterName,
        snapshot,
        () => mounted.current
      );
      dirty.current = false;
      setResult(outcomes);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      await Promise.all([
        client.invalidateQueries({ queryKey: aclKey(clusterName) }),
        client.invalidateQueries({
          queryKey: topicKeys.all(clusterName),
          predicate: (q) => q.queryKey.at(-1) === 'acls',
        }),
      ]);
      setBusy(false);
      lock.current = false;
    }
  };
  const heading = editing ? '编辑权限' : '新增授权';
  const count = plan ? plan.add.length + plan.remove.length : 0;
  return (
    <div className="stack">
      <div className="bar">
        <div className="row">
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={cancel}
          >
            <Icon name="back" />
            授权列表
          </button>
          <h1>{initial.revoke ? '撤销授权' : heading}</h1>
          <span className="pill">{clusterName}</span>
          {template && <span className="sub">模板 · {template.name}</span>}
        </div>
        <div className="row steps">
          <strong className={!preview ? 'accent' : ''}>1 配置权限</strong>
          <Icon name="next" />
          <strong className={preview && !result ? 'accent' : ''}>
            2 核对变更
          </strong>
          <Icon name="next" />
          <strong className={result ? 'accent' : ''}>3 提交结果</strong>
        </div>
      </div>
      {!canEdit && (
        <p role="alert" className="notice warning">
          当前无法编辑，请返回列表检查集群状态与权限。
        </p>
      )}
      {preview && plan ? (
        <Preview
          key={result ? 'result' : 'plan'}
          plan={plan}
          clusterName={clusterName}
          error={error}
          busy={busy}
          result={result}
          canEdit={canEdit}
          back={() => {
            if (initial.revoke) close();
            else {
              setPreview(false);
              setError('');
            }
          }}
          submit={() => submit(plan)}
          finish={() => close(plan.add[0]?.principal)}
        />
      ) : (
        <>
          <section className="panel identity">
            <div className="grow">
              <h3>
                授权主体
                <Help param="Principal" />
              </h3>
              {editing ? (
                <h2>{principal}</h2>
              ) : (
                <>
                  <textarea
                    aria-label="授权主体"
                    rows={Math.max(
                      1,
                      Math.min(principalsFrom(principal).length, 4)
                    )}
                    placeholder="输入用户名或完整主体，例如 User:alice"
                    value={principal}
                    onChange={(e) => {
                      dirty.current = true;
                      setPrincipal(e.target.value);
                    }}
                  />
                  <p className="sub">
                    每行一个，自动补齐 User: 前缀。授权不会创建 Kafka 账号。
                  </p>
                </>
              )}
            </div>
            {!editing && (
              <div className="grow">
                <h3>授权模板</h3>
                <select
                  aria-label="授权模板"
                  value={template?.id ?? ''}
                  onChange={(e) => {
                    const selected = templates.find(
                      (t) => t.id === e.target.value
                    );
                    const replace = () => {
                      dirty.current = true;
                      setTemplate(selected);
                      const values = selected?.rows ?? [blank()];
                      setRows(
                        values.map((row) => ({ ...row, id: allocateId() }))
                      );
                    };
                    if (
                      rows.some(
                        (row) =>
                          row.names ||
                          row.host ||
                          row.ops.length ||
                          row.effect !== 'ALLOW' ||
                          row.type !== 'TOPIC' ||
                          row.pattern !== 'LITERAL'
                      ) ||
                      rows.length > 1
                    )
                      confirm(
                        '切换模板会替换当前资源和操作，继续吗？',
                        replace
                      );
                    else replace();
                  }}
                >
                  <option value="">自定义权限</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <p className="sub">
                  {template?.note ?? '切换模板将替换下方资源草稿。'}
                </p>
              </div>
            )}
          </section>
          {principalsFrom(principal).includes('User:*') && (
            <div className="notice warning">
              通配主体将匹配所有用户，提交前须再次确认集群名。
            </div>
          )}
          {rows.map((row, i) => (
            <RuleEditor
              key={row.id}
              row={row}
              clearing={!!cleared(row)}
              index={i}
              version={version}
              clusterName={clusterName}
              change={updateRow}
              remove={removeRow}
              duplicate={duplicateRow}
            />
          ))}
          {editing && !rows.length && (
            <p className="notice warning">
              将撤销本次编辑范围内的全部显式规则，请核对预览。
            </p>
          )}
          <div>
            <button
              type="button"
              className="btn"
              onClick={() => {
                dirty.current = true;
                setRows([...rows, { ...blank(), id: allocateId() }]);
              }}
            >
              <Icon name="add" />
              添加资源
            </button>
          </div>
          <div className="bar footer">
            {plan ? (
              <div className="row" aria-live="polite">
                <span className="good">新增 {plan.add.length}</span>
                <span className="bad">删除 {plan.remove.length}</span>
                <span className="sub">保留 {plan.skip.length}</span>
                {!count && '无需变更'}
              </div>
            ) : (
              <span
                role={validate ? 'alert' : 'status'}
                className={validate ? 'bad' : 'sub'}
              >
                {validate
                  ? validation
                  : '请填写主体、资源和来源，勾选所需操作。'}
              </span>
            )}
            <div className="row">
              <button type="button" className="btn" onClick={cancel}>
                取消
              </button>
              <button
                type="button"
                className="btn primary"
                disabled={!canEdit || (!!plan && !count)}
                onClick={() => {
                  setValidate(true);
                  if (plan) setPreview(true);
                }}
              >
                预览变更
                <Icon name="next" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
