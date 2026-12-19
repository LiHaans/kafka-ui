import React, { useState } from 'react';
import { nanoid } from 'lib/functions/nanoid';
import { useConfirm } from 'lib/hooks/useConfirm';
import { Template, validateTemplate } from 'components/ACLPage/lib/templates';

import { Rules, useRuleRows } from './Rules';
import { Icon } from './shared';

type Props = {
  initial: Template;
  templates: Template[];
  clusterName: string;
  version?: string;
  canEdit: boolean;
  storageError: string;
  save: (next: Template[]) => boolean;
  close: () => void;
};

export default function TemplateEditor({
  initial,
  templates,
  clusterName,
  version,
  canEdit,
  storageError,
  save,
  close,
}: Props) {
  const confirm = useConfirm();
  const [name, setName] = useState(initial.name);
  const [note, setNote] = useState(initial.note);
  const [error, setError] = useState('');
  const rules = useRuleRows(initial.rows);
  const cancel = () => {
    if (rules.dirty.current || initial.name !== name || initial.note !== note)
      confirm('放弃未保存的模板？', close);
    else close();
  };
  const submit = () => {
    if (!canEdit) return;
    const template = {
      id: initial.id || nanoid(),
      name: name.trim(),
      note: note.trim(),
      rows: rules.rows.map(({ id, ...row }) => row),
    };
    setError('');
    try {
      validateTemplate(template, templates, version);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    const next = initial.id
      ? templates.map((t) => (t.id === initial.id ? template : t))
      : [template, ...templates];
    if (save(next)) close();
  };
  return (
    <div className="stack">
      <header className="row">
        <button type="button" className="btn" onClick={cancel}>
          <Icon name="back" />
          授权模板
        </button>
        <h1>{initial.id ? '编辑模板' : '新增模板'}</h1>
        <span className="pill">{clusterName}</span>
      </header>
      <section className="panel identity">
        <div className="grow">
          <h3>
            <label htmlFor="template-name">模板名称</label>
          </h3>
          <input
            id="template-name"
            value={name}
            placeholder="例如 订单查询"
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grow">
          <h3>
            <label htmlFor="template-note">模板说明</label>
          </h3>
          <input
            id="template-note"
            value={note}
            placeholder="选填，描述适用场景"
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <p className="sub template-hint">
          资源名和来源 IP 可留空，使用时再填写。模板不保存主体，保存模板不会修改
          Kafka 权限。
        </p>
      </section>
      <Rules rules={rules} clusterName={clusterName} version={version} />
      <div className="bar footer">
        {error || storageError ? (
          <span role="alert" className="bad">
            {error || storageError}
          </span>
        ) : (
          <span className="sub">保存在当前浏览器，仅用于本账号和集群。</span>
        )}
        <div className="row">
          <button type="button" className="btn" onClick={cancel}>
            取消
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={!canEdit}
            onClick={submit}
          >
            <Icon name="check" />
            保存模板
          </button>
        </div>
      </div>
    </div>
  );
}
