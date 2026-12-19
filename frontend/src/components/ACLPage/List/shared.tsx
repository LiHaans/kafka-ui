import React from 'react';
import type { KafkaAcl } from 'generated-sources';
import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import { acl } from 'lib/parameterHelp/acl';
import { operations } from 'components/ACLPage/lib/operations';
import type { Template } from 'components/ACLPage/lib/templates';

const paths = {
  shield: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z M8 12l3 3 5-6',
  refresh: 'M20 10a8 8 0 1 0-1 7 M20 4v6h-6',
  add: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  users:
    'M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 4a3.5 3.5 0 0 1 0 7m2 3c3 1 4 3 4 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15 15l6 6',
  edit: 'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',
  topic: 'M3 7 12 3l9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 11v5M12 7v.5',
  next: 'm9 5 7 7-7 7',
  back: 'm15 5-7 7 7 7',
  check: 'm5 12 5 5 9-10',
  consume: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  produce: 'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
  rw: 'M3 8h17l-4-4m5 12H4l4 4',
  meta: 'M2 12q10-16 20 0-10 16-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  stream: 'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3m3-6h-3v12h3',
};
export function Icon({
  name,
  size = 17,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export const label = (param: string) =>
  Object.hasOwn(acl, param) ? acl[param][0] : param;
export const resources = Object.keys(operations);
export const patternLabel = (a: KafkaAcl) =>
  a.resourceName === '*' && a.namePatternType === 'LITERAL'
    ? '全部资源'
    : label(a.namePatternType);
export const Help = ({ param, type }: { param: string; type?: string }) => (
  <ParameterHelp domain="acl" param={param} resourceType={type} />
);
export function Effect({ value }: { value: string }) {
  return <span className={`badge ${value}`}>{label(value)}</span>;
}
export function Resource({ item }: { item: KafkaAcl }) {
  return (
    <div className="resource">
      <span className="symbol">
        <Icon name={item.resourceType === 'GROUP' ? 'users' : 'topic'} />
      </span>
      <div>
        <strong>{item.resourceName}</strong>
        <div className="sub">
          {label(item.resourceType)} · {patternLabel(item)}
        </div>
      </div>
    </div>
  );
}
export function Pager({
  total,
  page,
  setPage,
  size = 12,
}: {
  total: number;
  page: number;
  setPage: (n: number) => void;
  size?: number;
}) {
  const pages = Math.ceil(total / size);
  if (pages < 2) return null;
  return (
    <div className="pager">
      <button
        type="button"
        className="btn small"
        disabled={!page}
        aria-label="上一页"
        onClick={() => setPage(page - 1)}
      >
        <Icon name="back" />
      </button>
      {page + 1} / {pages}
      <button
        type="button"
        className="btn small"
        disabled={page + 1 >= pages}
        aria-label="下一页"
        onClick={() => setPage(page + 1)}
      >
        <Icon name="next" />
      </button>
    </div>
  );
}
export function TemplateCards({
  templates,
  start,
  edit,
  remove,
  compact = false,
}: {
  templates: Template[];
  start?: (t: Template) => void;
  edit?: (t: Template) => void;
  remove?: (t: Template) => void;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'cards compact' : 'cards'}>
      {templates.slice(0, compact ? 3 : templates.length).map((t) => {
        const icon = Object.hasOwn(paths, t.id)
          ? (t.id as keyof typeof paths)
          : 'grid';
        return (
          <div key={t.id} className="template-card">
            <button
              type="button"
              className="card"
              disabled={!start}
              onClick={() => start?.(t)}
            >
              <span className={`symbol ${icon}`}>
                <Icon name={icon} size={20} />
              </span>
              <span className="card-content">
                <strong>{t.name}</strong>
                <span className="sub">
                  {t.note || `${t.rows.length} 组资源`}
                </span>
                {!compact && (
                  <span className="chips">
                    {t.rows.map((row) => (
                      <span
                        className={row.effect === 'DENY' ? 'pill DENY' : 'pill'}
                        key={JSON.stringify(row)}
                      >
                        {label(row.type)}
                        {row.pattern === 'PREFIXED' ? ' 前缀' : ''}
                        {row.names && ` · ${row.names.split('\n').join('、')}`}
                        {row.host && ` · ${row.host}`} · {label(row.effect)}{' '}
                        {row.ops.map(label).join('、')}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              {start && <Icon name="next" />}
            </button>
            {edit && remove && (
              <div className="row template-actions">
                <button
                  className="link"
                  type="button"
                  aria-label={`编辑模板 ${t.name}`}
                  onClick={() => edit(t)}
                >
                  <Icon name="edit" size={14} />
                  编辑
                </button>
                <button
                  className="link bad"
                  type="button"
                  aria-label={`删除模板 ${t.name}`}
                  onClick={() => remove(t)}
                >
                  删除
                </button>
                <button
                  className="btn small"
                  type="button"
                  aria-label={`使用模板 ${t.name}`}
                  onClick={() => start?.(t)}
                >
                  使用模板
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
