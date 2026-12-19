import { ConfigSource } from 'generated-sources';

export { CONFIG_SOURCE_NAME_MAP } from 'lib/zhCN/configSource';
export const CONFIG_SOURCE_PRIORITY = {
  [ConfigSource.DYNAMIC_TOPIC_CONFIG]: 1,
  [ConfigSource.DYNAMIC_BROKER_LOGGER_CONFIG]: 1,
  [ConfigSource.DYNAMIC_BROKER_CONFIG]: 1,
  [ConfigSource.DYNAMIC_DEFAULT_BROKER_CONFIG]: 1,
  [ConfigSource.DYNAMIC_CLIENT_METRICS_CONFIG]: 1,
  [ConfigSource.STATIC_BROKER_CONFIG]: 2,
  [ConfigSource.DEFAULT_CONFIG]: 3,
  [ConfigSource.UNKNOWN]: 4,
  UNHANDLED: 5,
} as const;
