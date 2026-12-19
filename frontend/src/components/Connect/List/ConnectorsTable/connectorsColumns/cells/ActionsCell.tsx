import React, { useContext } from 'react';
import {
  Action,
  ConnectorAction,
  ConnectorState,
  FullConnectorInfo,
  ResourceType,
} from 'generated-sources';
import { CellContext } from '@tanstack/react-table';
import { RouteParamsClusterTopic } from 'lib/paths';
import useAppParams from 'lib/hooks/useAppParams';
import { Dropdown } from 'components/common/Dropdown';
import {
  useDeleteConnector,
  useResetConnectorOffsets,
  useUpdateConnectorState,
} from 'lib/hooks/api/kafkaConnect';
import { useConfirm } from 'lib/hooks/useConfirm';
import { useIsMutating } from '@tanstack/react-query';
import { ActionDropdownItem } from 'components/common/ActionComponent';
import ClusterContext from 'components/contexts/ClusterContext';

const ActionsCell: React.FC<CellContext<FullConnectorInfo, unknown>> = ({
  row,
}) => {
  const { connect, name, status } = row.original;
  const { clusterName, topicName } = useAppParams<RouteParamsClusterTopic>();
  const { isReadOnly } = useContext(ClusterContext);
  const mutationsNumber = useIsMutating();
  const isMutating = mutationsNumber > 0;
  const confirm = useConfirm();
  const deleteMutation = useDeleteConnector({
    clusterName,
    connectName: connect,
    connectorName: name,
    topicName,
  });
  const stateMutation = useUpdateConnectorState({
    clusterName,
    connectName: connect,
    connectorName: name,
    topicName,
  });
  const resetConnectorOffsetsMutation = useResetConnectorOffsets({
    clusterName,
    connectName: connect,
    connectorName: name,
    topicName,
  });
  const handleDelete = () => {
    confirm(
      <>
        确认删除 <b>{name}</b> 连接器？
      </>,
      async () => {
        await deleteMutation.mutateAsync();
      }
    );
  };

  const resumeConnectorHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.RESUME);
  const restartConnectorHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.RESTART);

  const restartAllTasksHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.RESTART_ALL_TASKS);

  const restartFailedTasksHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.RESTART_FAILED_TASKS);

  const pauseConnectorHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.PAUSE);

  const stopConnectorHandler = () =>
    stateMutation.mutateAsync(ConnectorAction.STOP);

  const resetOffsetsHandler = () => {
    confirm(
      <>
        确认重置 <b>{name}</b> 连接器的 Offset？
      </>,
      () => resetConnectorOffsetsMutation.mutateAsync()
    );
  };

  return (
    <Dropdown>
      {(status.state === ConnectorState.PAUSED ||
        status.state === ConnectorState.STOPPED) && (
        <ActionDropdownItem
          onClick={resumeConnectorHandler}
          disabled={isMutating}
          permission={{
            resource: ResourceType.CONNECTOR,
            action: Action.OPERATE,
            value: `${connect}/${name}`,
          }}
          fallbackPermission={{
            resource: ResourceType.CONNECT,
            action: Action.OPERATE,
            value: connect,
          }}
        >
          恢复
        </ActionDropdownItem>
      )}
      {status.state === ConnectorState.RUNNING && (
        <ActionDropdownItem
          onClick={pauseConnectorHandler}
          disabled={isMutating}
          permission={{
            resource: ResourceType.CONNECTOR,
            action: Action.OPERATE,
            value: `${connect}/${name}`,
          }}
          fallbackPermission={{
            resource: ResourceType.CONNECT,
            action: Action.OPERATE,
            value: connect,
          }}
        >
          暂停
        </ActionDropdownItem>
      )}
      {status.state === ConnectorState.RUNNING && (
        <ActionDropdownItem
          onClick={stopConnectorHandler}
          disabled={isMutating}
          permission={{
            resource: ResourceType.CONNECTOR,
            action: Action.OPERATE,
            value: `${connect}/${name}`,
          }}
          fallbackPermission={{
            resource: ResourceType.CONNECT,
            action: Action.OPERATE,
            value: connect,
          }}
        >
          停止
        </ActionDropdownItem>
      )}
      <ActionDropdownItem
        onClick={restartConnectorHandler}
        disabled={isMutating || isReadOnly}
        permission={{
          resource: ResourceType.CONNECTOR,
          action: Action.OPERATE,
          value: `${connect}/${name}`,
        }}
        fallbackPermission={{
          resource: ResourceType.CONNECT,
          action: Action.OPERATE,
          value: connect,
        }}
      >
        重启连接器
      </ActionDropdownItem>
      <ActionDropdownItem
        onClick={restartAllTasksHandler}
        disabled={isMutating}
        permission={{
          resource: ResourceType.CONNECTOR,
          action: Action.OPERATE,
          value: `${connect}/${name}`,
        }}
        fallbackPermission={{
          resource: ResourceType.CONNECT,
          action: Action.OPERATE,
          value: connect,
        }}
      >
        重启所有任务
      </ActionDropdownItem>
      <ActionDropdownItem
        onClick={restartFailedTasksHandler}
        disabled={isMutating}
        permission={{
          resource: ResourceType.CONNECTOR,
          action: Action.OPERATE,
          value: `${connect}/${name}`,
        }}
        fallbackPermission={{
          resource: ResourceType.CONNECT,
          action: Action.OPERATE,
          value: connect,
        }}
      >
        重启失败的任务
      </ActionDropdownItem>
      <ActionDropdownItem
        onClick={resetOffsetsHandler}
        disabled={isMutating || status.state !== ConnectorState.STOPPED}
        danger
        permission={{
          resource: ResourceType.CONNECTOR,
          action: Action.RESET_OFFSETS,
          value: `${connect}/${name}`,
        }}
        fallbackPermission={{
          resource: ResourceType.CONNECT,
          action: Action.RESET_OFFSETS,
          value: connect,
        }}
      >
        重置 Offset
      </ActionDropdownItem>
      <ActionDropdownItem
        onClick={handleDelete}
        danger
        permission={{
          resource: ResourceType.CONNECTOR,
          action: Action.DELETE,
          value: `${connect}/${name}`,
        }}
        fallbackPermission={{
          resource: ResourceType.CONNECT,
          action: Action.DELETE,
          value: connect,
        }}
      >
        删除
      </ActionDropdownItem>
    </Dropdown>
  );
};

export default ActionsCell;
