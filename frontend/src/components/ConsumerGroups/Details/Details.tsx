import { resolve } from 'lib/parameterHelp/resolve';
import { enumLabel } from 'lib/zhCN/labels';
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAppParams from 'lib/hooks/useAppParams';
import {
  clusterConnectConnectorPath,
  clusterConsumerGroupResetRelativePath,
  clusterConsumerGroupsPath,
  ClusterGroupParam,
} from 'lib/paths';
import Search from 'components/common/Search/Search';
import ClusterContext from 'components/contexts/ClusterContext';
import * as Metrics from 'components/common/Metrics';
import { Tag } from 'components/common/Tag/Tag.styled';
import getTagColor from 'components/common/Tag/getTagColor';
import { Dropdown } from 'components/common/Dropdown';
import { ControlPanelWrapper } from 'components/common/ControlPanel/ControlPanel.styled';
import { Action, ConsumerGroupState, ResourceType } from 'generated-sources';
import { ActionDropdownItem } from 'components/common/ActionComponent';
import {
  useConsumerGroupDetails,
  useDeleteConsumerGroupMutation,
} from 'lib/hooks/api/consumers';
import Tooltip from 'components/common/Tooltip/Tooltip';
import ResourcePageHeading from 'components/common/ResourcePageHeading/ResourcePageHeading';
import { exportTableCSV, TableProvider } from 'components/common/NewTable';
import { Button } from 'components/common/Button/Button';
import ExportIcon from 'components/common/Icons/ExportIcon';
import PageLoader from 'components/common/PageLoader/PageLoader';
import ErrorPage from 'components/ErrorPage/ErrorPage';
import { getConnectorNameFromConsumerGroup } from 'lib/utils/connectorUtils';
import { LagTrendComponent } from 'lib/consumerGroups';
import { RefreshRateSelect } from 'components/common/RefreshRateSelect/RefreshRateSelect';
import { useConnectors } from 'lib/hooks/api/kafkaConnect';
import { useGetConsumerGroupLagsInfo } from 'components/ConsumerGroups/Details/useGetConsumerGroupLagsInfo';

import { TopicsTable } from './TopicsTable/TopicsTable';

const isConnect = (groupId: string | undefined) =>
  groupId?.startsWith('connect-');

const Details: React.FC = () => {
  const navigate = useNavigate();
  const { isReadOnly, hasKafkaConnectConfigured } = useContext(ClusterContext);
  const routeParams = useAppParams<ClusterGroupParam>();
  const { clusterName, consumerGroupID } = routeParams;

  const {
    data: consumerGroup,
    error,
    isSuccess,
    refetch,
    isLoading,
  } = useConsumerGroupDetails(routeParams);
  const deleteConsumerGroup = useDeleteConsumerGroupMutation(routeParams);

  const { data: connectors = [] } = useConnectors(
    clusterName,
    undefined,
    undefined,
    { enabled: hasKafkaConnectConfigured && isConnect(consumerGroup?.groupId) }
  );

  const connector = connectors.find(
    (c) => c.consumer === consumerGroup?.groupId
  );

  const { consumerGroupLagInfo, topicsLagInfo, partitionsLagInfo } =
    useGetConsumerGroupLagsInfo({
      consumerGroupID,
      clusterName,
    });

  const onDelete = async () => {
    await deleteConsumerGroup.mutateAsync();
    navigate('../');
  };

  const onResetOffsets = () => {
    navigate(clusterConsumerGroupResetRelativePath);
  };

  const hasAssignedTopics = consumerGroup?.topics !== 0;
  const connectorName = getConnectorNameFromConsumerGroup(consumerGroupID);

  return (
    <TableProvider>
      {({ table }) => {
        const handleExportClick = () => {
          exportTableCSV(table, { prefix: 'connector-topics' });
        };

        return (
          <>
            <div>
              <ResourcePageHeading
                text={consumerGroupID}
                backTo={clusterConsumerGroupsPath(clusterName)}
                backText="消费组（Consumer Group）"
              >
                <Button
                  buttonType="secondary"
                  buttonSize="M"
                  onClick={handleExportClick}
                >
                  <ExportIcon /> 导出 CSV
                </Button>

                {!isReadOnly && (
                  <Dropdown>
                    <ActionDropdownItem
                      onClick={onResetOffsets}
                      permission={{
                        resource: ResourceType.CONSUMER,
                        action: Action.RESET_OFFSETS,
                        value: consumerGroupID,
                      }}
                      disabled={!hasAssignedTopics}
                    >
                      重置 Offset
                    </ActionDropdownItem>
                    <ActionDropdownItem
                      confirm="确认删除此消费组？"
                      onClick={onDelete}
                      danger
                      permission={{
                        resource: ResourceType.CONSUMER,
                        action: Action.DELETE,
                        value: consumerGroupID,
                      }}
                    >
                      删除消费组
                    </ActionDropdownItem>
                  </Dropdown>
                )}
              </ResourcePageHeading>
            </div>

            {isLoading && <PageLoader />}

            {error && (
              <ErrorPage
                status={error.status}
                onClick={refetch}
                resourceName={`消费组（Consumer Group） ${consumerGroupID}`}
              />
            )}

            {isSuccess && (
              <>
                <Metrics.Wrapper>
                  <Metrics.Section>
                    <Metrics.Indicator label="状态">
                      <Tooltip
                        value={
                          <Tag color={getTagColor(consumerGroup?.state)}>
                            {enumLabel(consumerGroup?.state)}
                          </Tag>
                        }
                        content={resolve({
                          domain: 'group',
                          param:
                            consumerGroup?.state || ConsumerGroupState.UNKNOWN,
                        })}
                        placement="bottom-start"
                      />
                    </Metrics.Indicator>
                    <Metrics.Indicator label="成员">
                      {consumerGroup?.members}
                    </Metrics.Indicator>
                    <Metrics.Indicator label="已分配 Topic">
                      {consumerGroup?.topics}
                    </Metrics.Indicator>
                    <Metrics.Indicator label="已分配分区">
                      {consumerGroup?.partitions?.length}
                    </Metrics.Indicator>
                    <Metrics.Indicator label="协调器 ID">
                      {consumerGroup?.coordinator?.id}
                    </Metrics.Indicator>
                    <Metrics.Indicator label="总 Lag">
                      <LagTrendComponent
                        lag={consumerGroupLagInfo.lag}
                        trend={consumerGroupLagInfo.trend}
                      />
                    </Metrics.Indicator>
                    {connectorName && connector && (
                      <Metrics.Indicator label="连接器">
                        <Link
                          to={clusterConnectConnectorPath(
                            clusterName,
                            connector.connect,
                            connectorName
                          )}
                        >
                          {connectorName}
                        </Link>
                      </Metrics.Indicator>
                    )}
                  </Metrics.Section>
                </Metrics.Wrapper>
                <ControlPanelWrapper hasInput style={{ margin: '16px 0 20px' }}>
                  <Search placeholder="按 Topic 名称搜索" />

                  <RefreshRateSelect
                    storageKey={`consumer-group-${consumerGroupID}-refresh-rate`}
                  />
                </ControlPanelWrapper>
                <TopicsTable
                  partitions={consumerGroup?.partitions ?? []}
                  topicsLagInfo={topicsLagInfo}
                  partitionsLagInfo={partitionsLagInfo}
                />
              </>
            )}
          </>
        );
      }}
    </TableProvider>
  );
};

export default Details;
