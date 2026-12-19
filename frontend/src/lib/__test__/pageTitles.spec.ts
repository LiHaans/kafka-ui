import {
  clusterConnectConnectorConfigPath,
  clusterConnectorsRelativePath,
  clusterKsqlDbQueryPath,
  clusterTopicMessagesPath,
} from 'lib/paths';
import {
  buildPageTitle,
  getConnectDetailsPageTitle,
  getKafkaConnectPageTitle,
  getKsqlDbPageTitle,
  getTopicPageTitle,
} from 'lib/pageTitles';

describe('pageTitles', () => {
  it('builds titles from non-empty parts', () => {
    expect(buildPageTitle('消息', '', 'orders')).toBe(
      '消息 | orders | Kafbat UI'
    );
  });

  it('maps topic detail routes to section titles', () => {
    expect(
      getTopicPageTitle(
        clusterTopicMessagesPath('local', 'orders'),
        'local',
        'orders'
      )
    ).toBe('消息 | orders | local | Kafbat UI');
  });

  it('maps connector detail routes to section titles', () => {
    expect(
      getConnectDetailsPageTitle(
        clusterConnectConnectorConfigPath('local', 'main-connect', 'sink-a'),
        'local',
        'main-connect',
        'sink-a'
      )
    ).toBe('配置 | sink-a | local | Kafbat UI');
  });

  it('maps kafka connect list routes to page titles', () => {
    expect(
      getKafkaConnectPageTitle(clusterConnectorsRelativePath, 'local')
    ).toBe('连接器 | Kafka Connect | local | Kafbat UI');
  });

  it('maps ksqldb routes to page titles', () => {
    expect(getKsqlDbPageTitle(clusterKsqlDbQueryPath('local'), 'local')).toBe(
      '查询 | KSQL DB | local | Kafbat UI'
    );
  });
});
