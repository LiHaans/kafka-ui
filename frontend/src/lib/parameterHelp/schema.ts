import { Entries } from './types';

export const schema: Entries = {
  BACKWARD: ['向后兼容', '新读者能读取上一版数据。', '先升级消费者。'],
  FORWARD: ['向前兼容', '旧读者能读取新版数据，比较上一版。', '先升级生产者。'],
  FULL: [
    '双向兼容',
    '与上一版双向兼容。',
    '生产者与消费者独立升级时优先评估。',
  ],
  BACKWARD_TRANSITIVE: [
    '向后兼容全部历史',
    '新读者能读取所有历史版本。',
    '适合长期回放。',
  ],
  FORWARD_TRANSITIVE: [
    '向前兼容全部历史',
    '所有历史读者能读取新版数据。',
    '旧客户端长期运行时评估。',
  ],
  FULL_TRANSITIVE: [
    '双向兼容全部历史',
    '与所有历史版本双向兼容。',
    '多版本共存时使用，变更限制较严。',
  ],
  NONE: [
    '不检查兼容性',
    '跳过兼容性校验。',
    '仅在已自行验证读写兼容性时使用。',
  ],
  global: [
    '全局兼容级别',
    '影响未单独设置兼容级别的 Subject。',
    '变更前评估全部受影响的应用。',
  ],
  subject: [
    'Subject 兼容级别',
    '只作用于当前 Subject，未单设时通常继承全局。',
    '接口返回级别相同也无法确认继承关系。',
  ],
};
export const schemaLabel = (key: string) =>
  `${key} · ${Object.hasOwn(schema, key) ? schema[key][0] : '未知'}`;
