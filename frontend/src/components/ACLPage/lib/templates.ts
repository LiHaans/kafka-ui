import { useState } from 'react';
import { useUserInfo } from 'lib/hooks/useUserInfo';
import { LOCAL_STORAGE_KEY_PREFIX } from 'lib/constants';

import { blank, Row, expand } from './bindings';
import { operations } from './operations';
import { MAX_CHANGES } from './changes';

export type Template = {
  id: string;
  name: string;
  note: string;
  rows: Row[];
};

export const defaults: Template[] = [
  {
    id: 'consume',
    name: '消费 Topic',
    note: '读取消息并提交消费组进度',
    rows: [blank('TOPIC', ['READ']), blank('GROUP', ['READ'])],
  },
  {
    id: 'produce',
    name: '生产 Topic',
    note: '写入已有 Topic，不含创建',
    rows: [blank('TOPIC', ['WRITE'])],
  },
  {
    id: 'rw',
    name: '读写 Topic',
    note: '读写消息，消费组另行授权',
    rows: [blank('TOPIC', ['READ', 'WRITE'])],
  },
  {
    id: 'meta',
    name: '查看元数据',
    note: '查看 Topic 信息，不读取消息内容',
    rows: [blank('TOPIC', ['DESCRIBE'])],
  },
  {
    id: 'stream',
    name: 'Kafka Streams（高级）',
    note: '为输入和输出 Topic 授权，应用前缀将获得两条全部权限',
    rows: [
      blank('TOPIC', ['READ']),
      blank('TOPIC', ['WRITE']),
      blank('GROUP', ['ALL'], 'PREFIXED'),
      blank('TOPIC', ['ALL'], 'PREFIXED'),
    ],
  },
];

// Empty names and hosts are slots to fill when applying a template.
// Validate a concrete example, without storing or sending the placeholder values.
export function validateTemplate(
  template: Template,
  templates: Template[],
  version?: string
) {
  if (!template.name) throw Error('请填写模板名称。');
  if (templates.some((t) => t.id !== template.id && t.name === template.name))
    throw Error('模板名称已存在，请更换名称。');
  if (!template.rows.length) throw Error('请至少添加一行资源。');
  expand(
    ['User:example'],
    template.rows.map((r) => ({
      ...r,
      names: r.names || 'example',
      host: r.host || '*',
    })),
    version,
    MAX_CHANGES
  );
}

function loadTemplates(key: string): Template[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return defaults;
    const items: Template[] = JSON.parse(saved);
    if (
      Array.isArray(items) &&
      items.every(
        (t: Template) =>
          typeof t?.id === 'string' &&
          typeof t.name === 'string' &&
          typeof t.note === 'string' &&
          Array.isArray(t.rows) &&
          t.rows.every(
            (row: Row) =>
              Object.hasOwn(operations, row?.type) &&
              [row.names, row.host, row.effect, row.pattern].every(
                (v) => typeof v === 'string'
              ) &&
              Array.isArray(row.ops) &&
              row.ops.every((op) => typeof op === 'string')
          )
      )
    )
      return items;
  } catch {
    // The browser may restrict storage. Keep the built-ins usable.
  }
  return defaults;
}

export function useTemplates(clusterName: string) {
  const { username } = useUserInfo();
  const key = `${LOCAL_STORAGE_KEY_PREFIX}-acl-templates-v1-${JSON.stringify([
    window.basePath,
    username,
    clusterName,
  ])}`;
  const [templates, setTemplates] = useState(() => loadTemplates(key));
  const [storageError, setStorageError] = useState('');
  const persist = (next: Template[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemplates(next);
      setStorageError('');
      return true;
    } catch {
      setStorageError('无法保存模板，请检查浏览器存储权限和剩余空间。');
      return false;
    }
  };
  return { templates, storageError, persist };
}
