import { ConfigSource } from 'generated-sources';

export const CONFIG_SOURCE_NAME_MAP: Record<ConfigSource, string> = {
  [ConfigSource.DYNAMIC_TOPIC_CONFIG]: '动态 Topic 配置',
  [ConfigSource.DYNAMIC_BROKER_LOGGER_CONFIG]: '动态 Broker 日志配置',
  [ConfigSource.DYNAMIC_BROKER_CONFIG]: '动态 Broker 配置',
  [ConfigSource.DYNAMIC_DEFAULT_BROKER_CONFIG]: '动态 Broker 默认配置',
  [ConfigSource.DYNAMIC_CLIENT_METRICS_CONFIG]: '动态客户端指标订阅配置',
  [ConfigSource.STATIC_BROKER_CONFIG]: '静态 Broker 配置',
  [ConfigSource.DEFAULT_CONFIG]: '默认配置',
  [ConfigSource.UNKNOWN]: '未知',
} as const;
