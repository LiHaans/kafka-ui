import React, { useMemo, useState } from 'react';
import { useConfirm } from 'lib/hooks/useConfirm';
import { Template, useTemplates } from 'components/ACLPage/lib/templates';
import { MAX_CHANGES } from 'components/ACLPage/lib/changes';
import { useSearchParams } from 'react-router-dom';
import type { KafkaAcl } from 'generated-sources';
import {
  blank,
  indexBy,
  key,
  rowKey,
  writable,
  validPrincipal,
} from 'components/ACLPage/lib/bindings';

import {
  Icon,
  Resource,
  Effect,
  Help,
  TemplateCards,
  Pager,
  resources,
  label,
} from './shared';
import Editor, { Draft } from './Editor';
import TemplateEditor from './TemplateEditor';

type Props = {
  clusterName: string;
  acls: KafkaAcl[];
  version?: string;
  canEdit: boolean;
  updated: number;
  refreshing: boolean;
  refresh: () => void;
};
const tabs = [
  ['users', '按主体'],
  ['grid', '授权模板'],
  ['list', '规则明细'],
] as const;
const pageSize = 12;

const PrincipalDetails = React.memo(function PrincipalDetails({
  principal,
  items,
  edit,
  details,
  version,
  highlight,
}: {
  principal: string;
  items: KafkaAcl[];
  edit?: (
    principal: string,
    template: Template | undefined,
    scope: KafkaAcl[]
  ) => void;
  details: (tab: 'list', principal: string) => void;
  version?: string;
  highlight?: string;
}) {
  const [page, setPage] = useState(0);
  const groups = useMemo(() => {
    const rows = [...indexBy(items, rowKey).values()];
    return highlight
      ? rows.sort(
          (a, b) =>
            Number(b.some((item) => key(item) === highlight)) -
            Number(a.some((item) => key(item) === highlight))
        )
      : rows;
  }, [items, highlight]);
  const allowed = items.filter((a) => a.permission === 'ALLOW').length;
  const denied = items.filter((a) => a.permission === 'DENY').length;
  const scope = items.filter((a) => writable(a, version));
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(groups.length / pageSize) - 1)
  );
  return (
    <section className="panel detail">
      <div className="bar padded">
        <div className="row">
          <span className="avatar large">
            {principal.split(':').slice(1).join(':').charAt(0).toUpperCase() ||
              '?'}
          </span>
          <div>
            <h2>{principal}</h2>
            <div className="row sub">
              <span>
                {
                  new Set(
                    items.map((a) =>
                      JSON.stringify([
                        a.resourceType,
                        a.resourceName,
                        a.namePatternType,
                      ])
                    )
                  ).size
                }{' '}
                个资源
              </span>
              <span className="good">允许 {allowed}</span>
              <span className={denied ? 'bad' : ''}>拒绝 {denied}</span>
            </div>
          </div>
        </div>
        {edit && (
          <button
            type="button"
            className="btn"
            disabled={!scope.length || scope.length > MAX_CHANGES}
            onClick={() => edit(principal, undefined, scope)}
          >
            <Icon name="edit" />
            编辑权限
          </button>
        )}
      </div>
      {scope.length > MAX_CHANGES && (
        <p className="notice">
          此主体可编辑的规则超过 {MAX_CHANGES} 条，请使用「编辑此行」分批修改。
        </p>
      )}
      {scope.length < items.length && (
        <p className="notice warning">
          有 {items.length - scope.length}{' '}
          条规则因版本或格式限制仅供查看，编辑时将完整保留。
        </p>
      )}
      <div className="bar inset">
        <h3>权限矩阵</h3>
        <button
          type="button"
          className="link"
          onClick={() => details('list', principal)}
        >
          查看规则明细
          <Icon name="next" size={14} />
        </button>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>资源 / 匹配方式</th>
              <th>
                来源
                <Help param="Host" />
              </th>
              <th>效果</th>
              <th>显式操作</th>
              {edit && groups.length > 1 && <th>操作</th>}
            </tr>
          </thead>
          <tbody>
            {groups
              .slice(current * pageSize, (current + 1) * pageSize)
              .map((group) => {
                const item = group[0];
                return (
                  <tr
                    key={rowKey(item)}
                    className={
                      group.some((a) => key(a) === highlight) ? 'highlight' : ''
                    }
                  >
                    <td>
                      <Resource item={item} />
                    </td>
                    <td>{item.host === '*' ? '全部 (*)' : item.host}</td>
                    <td>
                      <Effect value={item.permission} />
                    </td>
                    <td>
                      <div className="chips">
                        {group.map((a) => (
                          <span className="pill operation" key={key(a)}>
                            {label(a.operation)}
                            <Help param={a.operation} type={a.resourceType} />
                          </span>
                        ))}
                      </div>
                    </td>
                    {edit && groups.length > 1 && (
                      <td>
                        <button
                          type="button"
                          className="link"
                          disabled={!group.some((a) => writable(a, version))}
                          onClick={() =>
                            edit(
                              principal,
                              undefined,
                              group.filter((a) => writable(a, version))
                            )
                          }
                        >
                          编辑此行
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <Pager page={current} total={groups.length} setPage={setPage} />
      <div className="hint">
        <Icon name="info" size={16} />
        仅展示显式 ACL。匹配的拒绝规则优先，实际访问还取决于隐含权限和集群策略。
      </div>
    </section>
  );
});

export default function Workbench({
  clusterName,
  acls,
  version,
  canEdit,
  updated,
  refreshing,
  refresh,
}: Props) {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<(typeof tabs)[number][0]>('users');
  const [selected, setSelected] = useState(params.get('principal') || '');
  const [query, setQuery] = useState('');
  const [exact, setExact] = useState('');
  const [showBinding, setShowBinding] = useState(!!params.get('binding'));
  const [type, setType] = useState('');
  const [effect, setEffect] = useState('');
  const [page, setPage] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const [draft, setDraft] = useState<Draft>();
  const { templates, persist, storageError } = useTemplates(clusterName);
  const [templateDraft, setTemplateDraft] = useState<Template>();
  const confirmDelete = useConfirm(true);
  const removeTemplate = (item: Template) => {
    confirmDelete(`删除模板「${item.name}」？已生效的 ACL 不受影响。`, () => {
      persist(templates.filter((t) => t.id !== item.id));
    });
  };
  const groups = useMemo(
    () =>
      [...indexBy(acls, (a) => a.principal).entries()].sort(([a], [b]) =>
        a.localeCompare(b, 'zh-CN')
      ),
    [acls]
  );
  const counts = {
    users: groups.length,
    grid: templates.length,
    list: acls.length,
  };
  const search = query.trim().toLowerCase();
  const principals = useMemo(
    () =>
      search
        ? groups.filter(([name]) => name.toLowerCase().includes(search))
        : groups,
    [groups, search]
  );
  const rules = useMemo(
    () =>
      tab !== 'list'
        ? []
        : acls.filter(
            (a) =>
              (!exact || a.principal === exact) &&
              (!type || a.resourceType === type) &&
              (!effect || a.permission === effect) &&
              [
                a.principal,
                a.resourceName,
                a.host,
                a.resourceType,
                label(a.resourceType),
                label(a.namePatternType),
                a.operation,
                label(a.operation),
              ].some((value) => value.toLowerCase().includes(search))
          ),
    [tab, acls, search, type, effect, exact]
  );
  const setFilter = (value: string) => {
    setQuery(value);
    if (tab === 'users') setSelected('');
    setPage(0);
  };
  const switchTab = React.useCallback((next: typeof tab, filter = '') => {
    setTab(next);
    setQuery('');
    setPage(0);
    setExact(filter);
    setShowBinding(false);
    setChecked([]);
    setEffect('');
    setType('');
  }, []);
  const target =
    tab === 'users' && !search
      ? principals.findIndex(([name]) => name === selected)
      : -1;
  const current = Math.min(
    target >= 0 ? Math.floor(target / pageSize) : page,
    Math.max(
      0,
      Math.ceil((tab === 'users' ? principals : rules).length / pageSize) - 1
    )
  );
  const start = current * pageSize;
  const visible = principals.slice(start, start + pageSize);
  const active = visible.find(([name]) => name === selected) ?? visible[0];
  const toggle = (id: string) =>
    setChecked((old) =>
      old.includes(id) ? old.filter((k) => k !== id) : [...old, id]
    );
  const begin = React.useCallback(
    (
      principal = '',
      template?: Template,
      scope: KafkaAcl[] = [],
      revoke = false
    ) => {
      setDraft({ principal, template, scope, base: acls, revoke });
    },
    [acls]
  );
  const checkedSet = new Set(checked);
  const checkedRules = checked.length
    ? rules.filter((a) => checkedSet.has(key(a)) && writable(a, version))
    : [];
  const selectable = visible
    .map(([name]) => name)
    .filter((name) => name !== 'User:*' && validPrincipal(name));
  const allOnPage =
    selectable.length > 0 && selectable.every((name) => checkedSet.has(name));
  const changeQuery = (value: string) => {
    setFilter(value);
    setShowBinding(false);
    if (tab === 'list') setChecked([]);
  };
  const lookup = (
    <div className="search">
      <Icon name="search" />
      <input
        type="search"
        aria-label={tab === 'users' ? '搜索主体' : '搜索规则'}
        placeholder={
          tab === 'users' ? '搜索主体' : '搜索主体、资源、来源或操作'
        }
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
      />
    </div>
  );

  if (templateDraft)
    return (
      <TemplateEditor
        initial={templateDraft}
        clusterName={clusterName}
        templates={templates}
        version={version}
        canEdit={canEdit}
        save={persist}
        storageError={storageError}
        close={() => setTemplateDraft(undefined)}
      />
    );

  if (draft)
    return (
      <Editor
        clusterName={clusterName}
        initial={draft}
        templates={templates}
        canEdit={canEdit}
        version={version}
        close={(principal) => {
          setDraft(undefined);
          setChecked([]);
          if (principal) {
            switchTab('users');
            setSelected(principal);
          }
        }}
      />
    );

  return (
    <>
      <header className="bar">
        <div className="row">
          <span className="symbol hero">
            <Icon name="shield" size={27} />
          </span>
          <div>
            <h1>ACL 授权</h1>
            <div className="sub">
              集群 {clusterName}
              {updated
                ? ` · 更新于 ${new Date(updated).toLocaleTimeString('zh-CN', { hour12: false })}`
                : ''}
            </div>
          </div>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn"
            disabled={refreshing}
            onClick={refresh}
          >
            <Icon name="refresh" />
            {refreshing ? '刷新中…' : '刷新'}
          </button>
          {canEdit ? (
            <button
              type="button"
              className="btn primary"
              onClick={() => begin()}
            >
              <Icon name="add" />
              新增授权
            </button>
          ) : (
            <span className="pill">只读</span>
          )}
        </div>
      </header>
      <nav className="tabs" aria-label="授权视图">
        {tabs.map(([id, title]) => (
          <button
            type="button"
            key={id}
            aria-pressed={tab === id}
            onClick={() => switchTab(id)}
          >
            <Icon name={id} />
            {title}
            <span>{counts[id]}</span>
          </button>
        ))}
      </nav>
      {tab === 'grid' && (
        <>
          <div className="bar intro">
            <div>
              <h2>授权模板</h2>
              <p className="sub">
                模板保存在当前浏览器，按账号和集群区分。使用后仍可调整资源和权限。
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                className="btn"
                onClick={() =>
                  setTemplateDraft({
                    id: '',
                    name: '',
                    note: '',
                    rows: [blank()],
                  })
                }
              >
                <Icon name="add" />
                新增模板
              </button>
            )}
          </div>
          {storageError && (
            <p role="alert" className="notice warning">
              {storageError}
            </p>
          )}
          {!templates.length && <p className="panel empty">暂无授权模板</p>}
          <TemplateCards
            templates={templates}
            start={canEdit ? (t) => begin('', t) : undefined}
            edit={canEdit ? setTemplateDraft : undefined}
            remove={canEdit ? removeTemplate : undefined}
          />
        </>
      )}
      {showBinding && !acls.some((a) => key(a) === params.get('binding')) && (
        <p role="status" className="notice warning">
          原始规则已变更或撤销，请重新核对。
        </p>
      )}
      {tab === 'users' && !groups.length && (
        <section className="panel empty">
          <Icon name="shield" size={42} />
          <h2>暂无 ACL 规则</h2>
          <p>仅显示已授权的主体。输入现有 Kafka 身份即可开始授权。</p>
          {canEdit && (
            <button
              type="button"
              className="btn primary"
              onClick={() => begin()}
            >
              输入主体授权
            </button>
          )}
        </section>
      )}
      {tab === 'users' && groups.length > 0 && (
        <div className="columns">
          <aside className="panel directory">
            <div className="bar">
              <h3>
                授权主体
                <Help param="Principal" />
              </h3>
              <span className="sub">
                {principals.length} / {groups.length}
              </span>
            </div>
            {lookup}
            {canEdit && selectable.length > 1 && (
              <label className="row all-on-page">
                <input
                  type="checkbox"
                  checked={allOnPage}
                  onChange={() =>
                    setChecked(
                      allOnPage
                        ? checked.filter((name) => !selectable.includes(name))
                        : [...new Set([...checked, ...selectable])]
                    )
                  }
                />
                选择本页主体
              </label>
            )}
            {visible.map(([name, items]) => (
              <div
                key={name}
                className={`person ${active?.[0] === name ? 'selected' : ''}`}
              >
                {canEdit && validPrincipal(name) && name !== 'User:*' && (
                  <input
                    type="checkbox"
                    aria-label={`选择 ${name}`}
                    checked={checkedSet.has(name)}
                    onChange={() => toggle(name)}
                  />
                )}
                <button
                  type="button"
                  aria-pressed={active?.[0] === name}
                  onClick={() => {
                    setSelected(name);
                    setShowBinding(false);
                  }}
                >
                  <strong>{name}</strong>
                  <span className="sub">
                    {name === 'User:*' ? '通配主体 · ' : ''}允许{' '}
                    {items.filter((a) => a.permission === 'ALLOW').length} ·
                    拒绝 {items.filter((a) => a.permission === 'DENY').length}
                  </span>
                </button>
                <Icon name="next" size={15} />
              </div>
            ))}
            {!visible.length && (
              <div className="empty">
                <p>没有匹配的主体</p>
                <button
                  type="button"
                  className="link"
                  onClick={() => setFilter('')}
                >
                  清空搜索
                </button>
              </div>
            )}
            <Pager
              total={principals.length}
              page={current}
              setPage={(n) => {
                setSelected('');
                setShowBinding(false);
                setPage(n);
              }}
            />
            {canEdit && checked.length > 0 && (
              <div className="stack">
                <div className="chips">
                  {checked.map((p) => (
                    <button
                      type="button"
                      className="pill"
                      key={p}
                      onClick={() => toggle(p)}
                    >
                      {p} ×
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => begin(checked.join('\n'))}
                >
                  批量授权（{checked.length}）
                </button>
              </div>
            )}
          </aside>
          {active && (
            <div className="stack">
              <PrincipalDetails
                key={active[0]}
                principal={active[0]}
                items={active[1]}
                highlight={
                  showBinding ? params.get('binding') || undefined : undefined
                }
                details={switchTab}
                edit={canEdit ? begin : undefined}
                version={version}
              />
              {canEdit && templates.length > 0 && validPrincipal(active[0]) && (
                <div>
                  <div className="bar quick">
                    <h3>
                      快速授权{' '}
                      <span className="sub">为 {active[0]} 追加权限</span>
                    </h3>
                    <button
                      type="button"
                      className="link"
                      onClick={() => switchTab('grid')}
                    >
                      全部模板
                      <Icon name="next" size={14} />
                    </button>
                  </div>
                  <TemplateCards
                    templates={templates}
                    compact
                    start={(t) => begin(active[0], t)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {tab === 'list' && (
        <section className="panel">
          <div className="bar padded">
            <div className="row">
              {exact && (
                <button
                  type="button"
                  className="pill"
                  onClick={() => {
                    setExact('');
                    changeQuery(query);
                  }}
                >
                  {exact} ×
                </button>
              )}
              {lookup}
              <select
                aria-label="资源类型"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  changeQuery(query);
                }}
              >
                <option value="">全部资源类型</option>
                {resources.map((r) => (
                  <option key={r} value={r}>
                    {label(r)}
                  </option>
                ))}
              </select>
              <select
                aria-label="效果"
                value={effect}
                onChange={(e) => {
                  setEffect(e.target.value);
                  changeQuery(query);
                }}
              >
                <option value="">全部效果</option>
                <option value="ALLOW">允许</option>
                <option value="DENY">拒绝</option>
              </select>
            </div>
            <span className="sub">
              {rules.length} / {acls.length} 条
            </span>
            {canEdit && (
              <button
                type="button"
                className="btn danger"
                disabled={
                  !checkedRules.length || checkedRules.length > MAX_CHANGES
                }
                onClick={() => begin('', undefined, checkedRules, true)}
              >
                撤销所选（{checkedRules.length}）
              </button>
            )}
          </div>
          {checkedRules.length > MAX_CHANGES && (
            <p role="alert" className="notice warning">
              每批最多撤销 {MAX_CHANGES} 条规则，请减少选择。
            </p>
          )}
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {canEdit && <th />}
                  <th>主体</th>
                  <th>资源 / 匹配方式</th>
                  <th>
                    来源
                    <Help param="Host" />
                  </th>
                  <th>操作</th>
                  <th>效果</th>
                </tr>
              </thead>
              <tbody>
                {rules.slice(start, start + pageSize).map((a) => (
                  <tr key={key(a)}>
                    {canEdit && (
                      <td>
                        <input
                          type="checkbox"
                          disabled={!writable(a, version)}
                          aria-label={`选择 ${a.principal} ${a.resourceName} ${label(a.namePatternType)} ${label(a.operation)} ${a.host} ${label(a.permission)}`}
                          checked={checkedSet.has(key(a))}
                          onChange={() => toggle(key(a))}
                        />
                      </td>
                    )}
                    <td>{a.principal}</td>
                    <td>
                      <Resource item={a} />
                    </td>
                    <td>{a.host}</td>
                    <td>
                      {label(a.operation)}
                      <Help param={a.operation} type={a.resourceType} />
                      <div className="sub">{a.operation}</div>
                    </td>
                    <td>
                      <Effect value={a.permission} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rules.length && <div className="empty">暂无匹配的规则</div>}
          <Pager page={current} total={rules.length} setPage={setPage} />
        </section>
      )}
    </>
  );
}
