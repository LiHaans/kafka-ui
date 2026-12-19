import { CONFIG_SOURCE_NAME_MAP } from 'lib/zhCN/configSource';
import type { TopicConfig } from 'generated-sources';

import { Domain } from './types';

import { dictionary } from './index';

export interface HelpProps {
  domain: Domain;
  param: string;
  config?: TopicConfig;
  resourceType?: string;
  globalLevel?: string;
  initial?: string;
}
const display = (v?: string) => (v === '' ? '（空串）' : (v ?? '未知'));
const groupNotes: Record<string, string> = {
  READ: '允许加入消费组、提交和读取 Offset。',
  DELETE: '允许删除消费组或已提交的 Offset。',
};
export function resolve({
  domain,
  param,
  config,
  resourceType,
  globalLevel,
  initial,
}: HelpProps) {
  const entry = Object.hasOwn(dictionary[domain], param)
    ? dictionary[domain][param]
    : undefined;
  const [title, meaning, advice, ref, inherit] = entry ?? [
    '参数说明',
    '暂未收录此参数。',
    '请核对当前 Kafka 版本的配置说明后再修改。',
  ];
  let description = meaning;
  if (resourceType === 'GROUP')
    description = Object.hasOwn(groupNotes, param)
      ? groupNotes[param]
      : meaning;
  if (resourceType === 'TRANSACTIONAL_ID' && param === 'WRITE')
    description = '允许使用该事务 ID 执行事务写入。';
  const lines = [`${title} · ${param}`, description];
  if (config?.isSensitive) return [...lines, '值已隐藏'].join('\n');
  if (domain === 'acl') lines.push('无默认授权');
  if (domain === 'group')
    lines.push(
      ['EARLIEST', 'LATEST', 'TIMESTAMP', 'OFFSET'].includes(param)
        ? '预选 EARLIEST，组须存在且为 EMPTY 或 DEAD。'
        : '运行时指标，无默认值'
    );
  if (domain === 'schema')
    lines.push(
      `全局级别 ${display(globalLevel)}`,
      'Subject 未单设时通常继承全局，不能仅凭相等判断。'
    );
  if (config) {
    const { source, value, defaultValue, synonyms } = config;
    const builtin =
      source === 'DEFAULT_CONFIG'
        ? value
        : synonyms?.find(
            (s) => s.name === param && s.source === 'DEFAULT_CONFIG'
          )?.value;
    lines.push(
      `当前值 ${display(value)}`,
      `来源 ${source ? (CONFIG_SOURCE_NAME_MAP[source] ?? source) : '未知'}`
    );
    if (domain === 'topic')
      lines.push(
        `移除 Topic 覆盖后的参考值 ${display(
          source === 'DEFAULT_CONFIG' ? value : defaultValue
        )}`
      );
    else lines.push(`内置默认值 ${display(builtin)}`);
    if (config.isReadOnly) lines.push('此处不可修改');
  } else if (domain === 'topic' || domain === 'broker') {
    if (initial !== undefined && entry)
      lines.push(`表单初值 ${display(initial)}`);
    if (param === 'name') lines.push('由创建者指定，无默认值');
    if (param === 'replicationFactor' && initial === undefined)
      lines.push('未指定时由 Broker 决定');
    if (param.includes('.') || param === 'preallocate')
      lines.push(
        `当前版本默认值未知。${
          inherit ? `未指定时继承 ${inherit}` : '请核对集群配置。'
        }`
      );
  }
  if (ref) lines.push(`Kafka 2.7.2 参考 ${ref}`);
  lines.push(`建议 ${advice}`);
  return lines.join('\n');
}
