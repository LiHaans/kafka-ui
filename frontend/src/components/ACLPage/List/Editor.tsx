import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { KafkaAcl } from 'generated-sources';
import { topicKeys } from 'lib/hooks/api/topics';
import { useConfirm } from 'lib/hooks/useConfirm';
import { aclKey, checkEditCapability } from 'lib/hooks/api/acl';
import { apply, Outcome } from 'components/ACLPage/lib/apply';
import {
  dangerous,
  diff,
  Plan,
  MAX_CHANGES,
} from 'components/ACLPage/lib/changes';
import {
  blank,
  expand,
  principalsFrom,
  restore,
  Row,
} from 'components/ACLPage/lib/bindings';
import type { Template } from 'components/ACLPage/lib/templates';

import { Help, Icon } from './shared';
import { useRuleRows, Rules } from './Rules';
import RecordInput from './RecordInput';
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
  templates: Template[];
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
  templates,
  clusterName,
  version,
  canEdit,
  close,
}: Props) {
  const client = useQueryClient();
  const confirm = useConfirm();
  const editing = initial.scope.length > 0;
  const [principal, setPrincipal] = useState(initial.principal);
  const [template, setTemplate] = useState(initial.template);
  const [original] = useState(() => restore(initial.scope));
  const rules = useRuleRows(
    initial.template?.rows ?? (editing ? original : [blank()])
  );
  const { rows, dirty } = rules;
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
    setPreview(true);
    setError('');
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
        {!preview && <span className="sub">每批最多 {MAX_CHANGES} 条变更</span>}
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
                  <RecordInput
                    label="授权主体"
                    principal
                    value={principal}
                    onChange={(value) => {
                      dirty.current = true;
                      setPrincipal(value);
                    }}
                  />
                  <p className="sub">
                    自动补齐 User: 前缀。可粘贴多行，点击标签编辑。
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
                      setTemplate(selected);
                      rules.replace(selected?.rows ?? [blank()]);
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
                  {template?.note || '切换模板将替换下方资源草稿。'}
                </p>
              </div>
            )}
          </section>
          {principalsFrom(principal).includes('User:*') && (
            <div className="notice warning">
              通配主体 User:* 将匹配所有用户。
            </div>
          )}
          <Rules
            rules={rules}
            clusterName={clusterName}
            version={version}
            cleared={cleared}
          />
          {editing && !rows.length && (
            <p className="notice warning">
              保存后将撤销本次编辑范围内的全部显式规则。
            </p>
          )}
          {plan && dangerous(plan) && (
            <div className="notice warning">
              本次变更涉及大范围授权或敏感撤销，可能影响集群访问。可在预览中查看明细。
            </div>
          )}
          <div className="bar footer">
            {plan ? (
              <div className="row totals" aria-live="polite">
                <span className="badge ALLOW">新增 {plan.add.length}</span>
                <span className="badge DENY">删除 {plan.remove.length}</span>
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
                className="btn"
                disabled={!canEdit || busy || (!!plan && !count)}
                onClick={() => {
                  setValidate(true);
                  if (plan) setPreview(true);
                }}
              >
                预览变更
              </button>
              <button
                type="button"
                className={
                  plan?.remove.length && !plan.add.length
                    ? 'btn destructive'
                    : 'btn primary'
                }
                disabled={!canEdit || busy || (!!plan && !count)}
                onClick={() => {
                  setValidate(true);
                  if (plan && count) submit(plan);
                }}
              >
                <Icon name="check" />
                {editing ? '保存更改' : '提交授权'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
