import {
  clusterConnectConnectorConfigPath,
  clusterConnectConnectorPath,
  clusterConnectConnectorTopicsPath,
  clusterConnectConnectorTasksPath,
  clusterKsqlDbPath,
  clusterKsqlDbQueryPath,
  clusterKsqlDbStreamsPath,
  clusterKsqlDbTablesPath,
  clusterTopicAclsRelativePath,
  clusterTopicConnectorsRelativePath,
  clusterTopicConsumerGroupsPath,
  clusterTopicEditPath,
  clusterTopicMessagesPath,
  clusterTopicPath,
  clusterTopicSettingsPath,
  clusterTopicStatisticsPath,
  kafkaConnectClustersRelativePath,
} from 'lib/paths';

const APP_NAME = 'Kafbat UI';

export const buildPageTitle = (...parts: Array<string | undefined | null>) =>
  [...parts.filter((part): part is string => !!part?.trim()), APP_NAME].join(
    ' | '
  );

export const getKafkaConnectPageTitle = (
  currentPath: string | undefined,
  clusterName: string
) => {
  if (currentPath === kafkaConnectClustersRelativePath) {
    return buildPageTitle('集群', 'Kafka Connect', clusterName);
  }

  return buildPageTitle('连接器', 'Kafka Connect', clusterName);
};

export const getKsqlDbPageTitle = (pathname: string, clusterName: string) => {
  if (pathname === clusterKsqlDbQueryPath(clusterName)) {
    return buildPageTitle('查询', 'KSQL DB', clusterName);
  }

  if (pathname === clusterKsqlDbStreamsPath(clusterName)) {
    return buildPageTitle('流', 'KSQL DB', clusterName);
  }

  if (
    pathname === clusterKsqlDbTablesPath(clusterName) ||
    pathname === clusterKsqlDbPath(clusterName)
  ) {
    return buildPageTitle('表', 'KSQL DB', clusterName);
  }

  return buildPageTitle('表', 'KSQL DB', clusterName);
};

export const getConnectDetailsPageTitle = (
  pathname: string,
  clusterName: string,
  connectName: string,
  connectorName: string
) => {
  if (
    pathname ===
    clusterConnectConnectorConfigPath(clusterName, connectName, connectorName)
  ) {
    return buildPageTitle('配置', connectorName, clusterName);
  }

  if (
    pathname ===
    clusterConnectConnectorTopicsPath(clusterName, connectName, connectorName)
  ) {
    return buildPageTitle('Topic 列表', connectorName, clusterName);
  }

  if (
    pathname ===
      clusterConnectConnectorTasksPath(
        clusterName,
        connectName,
        connectorName
      ) ||
    pathname ===
      clusterConnectConnectorPath(clusterName, connectName, connectorName)
  ) {
    return buildPageTitle('任务', connectorName, clusterName);
  }

  return buildPageTitle(connectorName, clusterName);
};

export const getTopicPageTitle = (
  pathname: string,
  clusterName: string,
  topicName: string
) => {
  if (pathname === clusterTopicMessagesPath(clusterName, topicName)) {
    return buildPageTitle('消息', topicName, clusterName);
  }

  if (pathname === clusterTopicSettingsPath(clusterName, topicName)) {
    return buildPageTitle('设置', topicName, clusterName);
  }

  if (pathname === clusterTopicConsumerGroupsPath(clusterName, topicName)) {
    return buildPageTitle('消费组（Consumer Group）', topicName, clusterName);
  }

  if (pathname === clusterTopicStatisticsPath(clusterName, topicName)) {
    return buildPageTitle('统计', topicName, clusterName);
  }

  if (
    pathname ===
    `${clusterTopicPath(clusterName, topicName)}/${clusterTopicAclsRelativePath}`
  ) {
    return buildPageTitle('ACL 授权', topicName, clusterName);
  }

  if (
    pathname ===
    `${clusterTopicPath(clusterName, topicName)}/${clusterTopicConnectorsRelativePath}`
  ) {
    return buildPageTitle('连接器', topicName, clusterName);
  }

  if (pathname === clusterTopicEditPath(clusterName, topicName)) {
    return buildPageTitle('编辑', topicName, clusterName);
  }

  return buildPageTitle(topicName, clusterName);
};
