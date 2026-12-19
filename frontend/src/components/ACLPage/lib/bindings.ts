import type { KafkaAcl } from 'generated-sources';
import { operations } from 'components/ACLPage/lib/operations';

export const rowKey = (a: KafkaAcl) =>
  JSON.stringify([
    a.resourceType,
    a.resourceName,
    a.namePatternType,
    a.principal,
    a.host,
    a.permission,
    a.operation === 'ALL',
  ]);
export const key = (a: KafkaAcl) =>
  JSON.stringify([
    a.resourceType,
    a.resourceName,
    a.namePatternType,
    a.principal,
    a.host,
    a.permission,
    a.operation,
  ]);

export function indexBy(items: KafkaAcl[], by: (a: KafkaAcl) => string) {
  const map = new Map<string, KafkaAcl[]>();
  items.forEach((a) => {
    const id = by(a);
    const group = map.get(id);
    if (group) group.push(a);
    else map.set(id, [a]);
  });
  return map;
}

export const supportsUser = (version?: string) => {
  const match = /^(\d+)\.(\d+)/.exec(version || '');
  return (
    !!match &&
    (Number(match[1]) > 3 || (Number(match[1]) === 3 && Number(match[2]) >= 3))
  );
};

export const validHost = (host: string) => {
  if (host === '*') return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host))
    return host
      .split('.')
      .every((n) => Number(n) < 256 && String(Number(n)) === n);
  if (!host.includes(':') || !/^[a-f0-9:.]+$/i.test(host)) return false;
  try {
    return !!new URL(`http://[${host}]/`).hostname;
  } catch {
    return false;
  }
};
export const validPrincipal = (value: string) =>
  /^[^:\s]+:.+$/u.test(value) &&
  value === value.trim() &&
  !/\s/u.test(value[value.indexOf(':') + 1]) &&
  !/[\r\n\t]/.test(value);
export const lines = (s: string) => [
  ...new Set(s.split(/\r?\n/).filter(Boolean)),
];
export const principalsFrom = (s: string) => [
  ...new Set(lines(s).map((p) => (p.includes(':') ? p : `User:${p}`))),
];

function validName(type: string, name: string, pattern: string) {
  if (!name || name.trim() !== name || /[\r\n]/.test(name)) return false;
  if (type === 'CLUSTER')
    return name === 'kafka-cluster' && pattern === 'LITERAL';
  if (name.includes('*')) return name === '*' && pattern === 'LITERAL';
  return (
    type !== 'TOPIC' ||
    (/^[\w.-]{1,249}$/.test(name) &&
      (pattern === 'PREFIXED' || !['.', '..'].includes(name)))
  );
}

// Only include bindings we can losslessly round-trip through the form.
export const writable = (a: KafkaAcl, version?: string) =>
  Object.hasOwn(operations, a.resourceType) &&
  (a.resourceType !== 'USER' || supportsUser(version)) &&
  (a.operation === 'ALL' || operations[a.resourceType].includes(a.operation)) &&
  ['ALLOW', 'DENY'].includes(a.permission) &&
  ['LITERAL', 'PREFIXED'].includes(a.namePatternType) &&
  validPrincipal(a.principal) &&
  validHost(a.host) &&
  validName(a.resourceType, a.resourceName, a.namePatternType);

export type Row = {
  type: string;
  pattern: string;
  names: string;
  host: string;
  effect: string;
  ops: string[];
};
export const blank = (
  type = 'TOPIC',
  ops: string[] = [],
  pattern = 'LITERAL'
): Row => ({
  type,
  ops,
  pattern,
  names: type === 'CLUSTER' ? 'kafka-cluster' : '',
  host: '',
  effect: 'ALLOW',
});
export function restore(items: KafkaAcl[]): Row[] {
  return Array.from(indexBy(items, rowKey).values(), (group) => {
    const a = group[0];
    return {
      type: a.resourceType,
      pattern: a.resourceName === '*' ? 'WILDCARD' : a.namePatternType,
      names: a.resourceName,
      host: a.host,
      effect: a.permission,
      ops: group.map((b) => b.operation),
    };
  });
}

export function expand(
  principals: string[],
  rows: Row[],
  version?: string,
  limit = Infinity
) {
  if (!principals.length || !principals.every(validPrincipal))
    throw Error('请逐行填写有效的主体，类型和名称都不能为空。');
  if (principals.includes('User:*') && principals.length > 1)
    throw Error('通配主体 User:* 需要单独授权。');
  const result = new Map<string, KafkaAcl>();
  rows.forEach(({ type, pattern, names, host, ops, effect }, idx) => {
    const fail = (message: string) => {
      throw Error(`第 ${idx + 1} 行，${message}`);
    };
    if (!ops.length) fail('请勾选权限，或移除此行。');
    if (ops.includes('ALL') && ops.length > 1) fail('全部权限必须单独选择。');
    if (!validHost(host)) fail('请指定有效的 IPv4、IPv6 或所有来源。');
    const resources = lines(names);
    if (!resources.length) fail('请填写资源名或前缀。');
    resources.forEach((resourceName) => {
      if (
        (pattern !== 'WILDCARD' && resourceName.includes('*')) ||
        (pattern === 'WILDCARD' && resourceName !== '*')
      )
        fail('请通过匹配方式选择全部资源，不能手输星号。');
      const namePatternType = pattern === 'WILDCARD' ? 'LITERAL' : pattern;
      if (!validName(type, resourceName, namePatternType))
        fail('资源名无效，请检查长度、字符和首尾空白。');
      principals.forEach((principal) =>
        ops.forEach((operation) => {
          const a = {
            resourceType: type,
            resourceName,
            namePatternType,
            principal,
            host,
            operation,
            permission: effect,
          } as KafkaAcl;
          if (!writable(a, version)) fail('资源、权限、版本或匹配方式无效。');
          result.set(key(a), a);
          if (result.size > limit) fail('每批最多变更 100 条，请拆分提交。');
        })
      );
    });
  });
  return [...result.values()];
}
