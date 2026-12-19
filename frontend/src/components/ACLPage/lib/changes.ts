import type { KafkaAcl } from 'generated-sources';

import { key } from './bindings';

export const MAX_CHANGES = 100;
export type Plan = {
  base: KafkaAcl[];
  add: KafkaAcl[];
  remove: KafkaAcl[];
  skip: KafkaAcl[];
};
const unique = (items: KafkaAcl[]) => new Map(items.map((a) => [key(a), a]));
export function diff(
  base: KafkaAcl[],
  scope: KafkaAcl[],
  desired: KafkaAcl[]
): Plan {
  const old = unique(base);
  const next = unique(desired);
  const add = [...next.values()].filter((a) => !old.has(key(a)));
  const inserted = unique(add);
  if (
    add.some((a) =>
      inserted.has(
        key({
          ...a,
          permission: (a.permission === 'ALLOW'
            ? 'DENY'
            : 'ALLOW') as KafkaAcl['permission'],
        })
      )
    )
  )
    throw Error('同一目标不能同时新增允许和拒绝，请明确选择。');
  const remove = [...unique(scope).values()].filter(
    (a) => old.has(key(a)) && !next.has(key(a))
  );
  return {
    base,
    add,
    remove,
    skip: [...next.values()].filter((a) => old.has(key(a))),
  };
}
export function risks(a: KafkaAcl, remove: boolean) {
  const warnings = [];
  if (a.resourceType === 'CLUSTER') warnings.push('集群级');
  if (a.principal === 'User:*') warnings.push('通配主体');
  if (a.resourceName === '*') warnings.push('全部资源');
  if (a.host === '*') warnings.push('所有来源');
  if (a.namePatternType === 'PREFIXED') warnings.push('含未来同前缀资源');
  if (a.operation === 'ALL') warnings.push('全部权限');
  if (a.permission === 'DENY')
    warnings.push(remove ? '撤销拒绝可能开放访问' : '拒绝优先');
  if (remove) warnings.push('删除显式规则');
  return warnings;
}
export const dangerous = ({ add, remove }: Plan) =>
  remove.length > 1 ||
  remove.some((a) => a.permission === 'DENY') ||
  [...add, ...remove].some(
    (a) =>
      a.resourceType === 'CLUSTER' ||
      a.resourceName === '*' ||
      a.principal === 'User:*' ||
      a.operation === 'ALL'
  );
export function overlaps(a: KafkaAcl, b: KafkaAcl) {
  const covers = (x: KafkaAcl, y: KafkaAcl) =>
    x.resourceName === '*' ||
    x.resourceName === y.resourceName ||
    (x.namePatternType === 'PREFIXED' &&
      y.resourceName.startsWith(x.resourceName));
  const implies = (x: KafkaAcl, y: KafkaAcl) =>
    x.operation === y.operation ||
    x.operation === 'ALL' ||
    (x.permission === 'ALLOW' &&
      ((y.operation === 'DESCRIBE' &&
        ['READ', 'WRITE', 'DELETE', 'ALTER'].includes(x.operation)) ||
        (y.operation === 'DESCRIBE_CONFIGS' &&
          x.operation === 'ALTER_CONFIGS')));
  return (
    a.resourceType === b.resourceType &&
    (a.principal === b.principal ||
      [a.principal, b.principal].includes('User:*')) &&
    (a.host === b.host || [a.host, b.host].includes('*')) &&
    (implies(a, b) || implies(b, a)) &&
    (covers(a, b) || covers(b, a)) &&
    key(a) !== key(b)
  );
}
export function drift(plan: Plan, current: KafkaAcl[]) {
  const targets = new Set(
    [...plan.add, ...plan.remove, ...plan.skip].map((a) => a.principal)
  );
  const relevant = (a: KafkaAcl) =>
    targets.has('User:*') ||
    targets.has(a.principal) ||
    a.principal === 'User:*';
  const before = unique(plan.base.filter(relevant));
  const now = unique(current.filter(relevant));
  return [
    ...Array.from(before.values()).filter((a) => !now.has(key(a))),
    ...Array.from(now.values()).filter((a) => !before.has(key(a))),
  ];
}
