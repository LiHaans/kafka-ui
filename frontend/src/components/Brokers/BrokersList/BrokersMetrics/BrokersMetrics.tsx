import React from 'react';
import * as Metrics from 'components/common/Metrics';
import { ControllerType } from 'generated-sources';

import * as S from './BrokersMetrics.styled';

type BrokersMetricsProps = {
  brokerCount: number | undefined;
  inSyncReplicasCount: number | undefined;
  outOfSyncReplicasCount: number | undefined;
  offlinePartitionCount: number | undefined;
  activeControllers: number | undefined;
  onlinePartitionCount: number | undefined;
  underReplicatedPartitionCount: number | undefined;
  version: string | undefined;
  controller: ControllerType | undefined;
};

export const BrokersMetrics = ({
  brokerCount,
  version,
  activeControllers,
  outOfSyncReplicasCount,
  inSyncReplicasCount,
  offlinePartitionCount,
  underReplicatedPartitionCount,
  onlinePartitionCount,
  controller,
}: BrokersMetricsProps) => {
  const replicas = (inSyncReplicasCount ?? 0) + (outOfSyncReplicasCount ?? 0);
  const areAllInSync = inSyncReplicasCount && replicas === inSyncReplicasCount;
  const partitionIsOffline = offlinePartitionCount && offlinePartitionCount > 0;

  const isActiveControllerUnKnown = typeof activeControllers === 'undefined';

  return (
    <Metrics.Wrapper>
      <Metrics.Section title="运行时间">
        <Metrics.Indicator label="Broker 数量">{brokerCount}</Metrics.Indicator>

        <Metrics.Indicator
          label="活动 Controller"
          isAlert={isActiveControllerUnKnown}
        >
          {isActiveControllerUnKnown ? (
            <S.DangerText>无活动 Controller</S.DangerText>
          ) : (
            activeControllers
          )}
        </Metrics.Indicator>

        <Metrics.Indicator label="版本">{version}</Metrics.Indicator>
      </Metrics.Section>

      <Metrics.Section title="分区数">
        <Metrics.Indicator
          label="在线"
          isAlert
          alertType={partitionIsOffline ? 'error' : 'success'}
        >
          {partitionIsOffline ? (
            <Metrics.RedText>{onlinePartitionCount}</Metrics.RedText>
          ) : (
            onlinePartitionCount
          )}
          <Metrics.LightText>
            {` / ${(onlinePartitionCount || 0) + (offlinePartitionCount || 0)}
              `}
          </Metrics.LightText>
        </Metrics.Indicator>

        <Metrics.Indicator
          label="URP"
          title="副本不足的分区"
          isAlert
          alertType={!underReplicatedPartitionCount ? 'success' : 'error'}
        >
          {!underReplicatedPartitionCount ? (
            <Metrics.LightText>
              {underReplicatedPartitionCount}
            </Metrics.LightText>
          ) : (
            <Metrics.RedText>{underReplicatedPartitionCount}</Metrics.RedText>
          )}
        </Metrics.Indicator>

        <Metrics.Indicator
          label="同步副本"
          isAlert
          alertType={areAllInSync ? 'success' : 'error'}
        >
          {areAllInSync ? (
            replicas
          ) : (
            <Metrics.RedText>{inSyncReplicasCount}</Metrics.RedText>
          )}
          <Metrics.LightText> / {replicas}</Metrics.LightText>
        </Metrics.Indicator>

        <Metrics.Indicator label="未同步副本">
          {outOfSyncReplicasCount}
        </Metrics.Indicator>

        <Metrics.Indicator label="Controller 类型">
          {(() => {
            switch (controller) {
              case ControllerType.KRAFT:
                return 'KRaft';
              case ControllerType.ZOOKEEPER:
                return 'ZooKeeper';
              default:
                return '未知';
            }
          })()}
        </Metrics.Indicator>
      </Metrics.Section>
    </Metrics.Wrapper>
  );
};
