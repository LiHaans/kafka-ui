import { enumLabel } from 'lib/zhCN/labels';
import React, { useState } from 'react';
import * as C from 'components/common/Tag/Tag.styled';
import * as Metrics from 'components/common/Metrics';
import { Button } from 'components/common/Button/Button';
import { Modal } from 'components/common/Modal';
import getTagColor from 'components/common/Tag/getTagColor';
import { Connector, ConnectorState, Task } from 'generated-sources';
import { clusterConsumerGroupDetailsPath } from 'lib/paths';
import { Link, useParams } from 'react-router-dom';

import getTaskMetrics from './getTaskMetrics';
import * as S from './Overview.styled';

const Overview: React.FC<{ tasks: Task[]; connector: Connector }> = ({
  tasks,
  connector,
}) => {
  const [showTraceModal, setShowTraceModal] = useState(false);
  const { clusterName } = useParams<{ clusterName: string }>();

  const { running, failed } = getTaskMetrics(tasks);

  const canShowTrace = (connectorData: Connector) =>
    connectorData.status.state === ConnectorState.FAILED &&
    !!connectorData.status.trace;

  const handleStateClick = () => {
    if (canShowTrace(connector)) {
      setShowTraceModal(true);
    }
  };

  return (
    <>
      <Metrics.Wrapper>
        <Metrics.Section>
          {connector.status?.workerId && (
            <Metrics.Indicator label="工作节点">
              {connector.status.workerId}
            </Metrics.Indicator>
          )}
          <Metrics.Indicator label="类型">
            {enumLabel(connector.type)}
          </Metrics.Indicator>
          {connector.config['connector.class'] && (
            <Metrics.Indicator label="类名">
              {connector.config['connector.class']}
            </Metrics.Indicator>
          )}
          <Metrics.Indicator label="状态">
            <C.Tag
              color={getTagColor(connector.status.state)}
              clickable={canShowTrace(connector)}
              onClick={handleStateClick}
            >
              {enumLabel(connector.status.state)}
            </C.Tag>
          </Metrics.Indicator>
          <Metrics.Indicator label="运行中任务">{running}</Metrics.Indicator>
          <Metrics.Indicator
            label="失败任务"
            isAlert
            alertType={failed > 0 ? 'error' : 'success'}
          >
            {failed}
          </Metrics.Indicator>
          {connector.consumer && clusterName && (
            <Metrics.Indicator label="消费组（Consumer Group）">
              <Link
                to={clusterConsumerGroupDetailsPath(
                  clusterName,
                  encodeURIComponent(connector.consumer)
                )}
              >
                {connector.consumer}
              </Link>
            </Metrics.Indicator>
          )}
        </Metrics.Section>
      </Metrics.Wrapper>

      {showTraceModal && (
        <Modal
          isOpen={showTraceModal}
          onClose={() => setShowTraceModal(false)}
          title="连接器错误详情"
          footer={
            <Button
              buttonType="primary"
              buttonSize="M"
              onClick={() => setShowTraceModal(false)}
            >
              关闭
            </Button>
          }
        >
          {connector.status.workerId && (
            <S.WorkerInfo>工作节点 {connector.status.workerId}</S.WorkerInfo>
          )}

          {connector.status.trace && (
            <S.TraceContent>
              <div>{connector.status.trace}</div>
            </S.TraceContent>
          )}
        </Modal>
      )}
    </>
  );
};

export default Overview;
