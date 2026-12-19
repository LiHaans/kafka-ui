import React, { Suspense } from 'react';
import {
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  clusterTopicAclsRelativePath,
  clusterTopicConnectorsRelativePath,
  clusterTopicConsumerGroupsRelativePath,
  clusterTopicEditRelativePath,
  clusterTopicMessagesRelativePath,
  clusterTopicSettingsRelativePath,
  clusterTopicsPath,
  clusterTopicStatisticsRelativePath,
  RouteParamsClusterTopic,
} from 'lib/paths';
import { getTopicPageTitle } from 'lib/pageTitles';
import ClusterContext from 'components/contexts/ClusterContext';
import {
  ActionButton,
  ActionNavLink,
  ActionDropdownItem,
} from 'components/common/ActionComponent';
import Navbar from 'components/common/Navigation/Navbar.styled';
import useAppParams from 'lib/hooks/useAppParams';
import { Dropdown, DropdownItemHint } from 'components/common/Dropdown';
import {
  useClearTopicMessages,
  useDeleteTopic,
  useRecreateTopic,
  useTopicConnectors,
  useTopicDetails,
} from 'lib/hooks/api/topics';
import {
  Action,
  CleanUpPolicy,
  ResourceType,
  TopicMessage,
} from 'generated-sources';
import PageLoader from 'components/common/PageLoader/PageLoader';
import SlidingSidebar from 'components/common/SlidingSidebar';
import useBoolean from 'lib/hooks/useBoolean';
import { useProduceMessage } from 'lib/hooks/useProduceMessage';
import ResourcePageHeading from 'components/common/ResourcePageHeading/ResourcePageHeading';
import { TopicActionsProvider } from 'components/contexts/TopicActionsContext';
import ErrorPage from 'components/ErrorPage/ErrorPage';

import Messages from './Messages/Messages';
import Overview from './Overview/Overview';
import Settings from './Settings/Settings';
import TopicConsumerGroups from './ConsumerGroups/TopicConsumerGroups';
import Statistics from './Statistics/Statistics';
import Edit from './Edit/Edit';
import Connectors from './Connectors/Connectors';
import SendMessage from './SendMessage/SendMessage';
import Acls from './Acls/Acls';

const Topic: React.FC = () => {
  const {
    value: isSidebarOpen,
    setFalse: closeSidebar,
    setTrue: openSidebar,
  } = useBoolean(false);

  const { messageData, setMessage, clearMessage } = useProduceMessage();

  const { clusterName, topicName } = useAppParams<RouteParamsClusterTopic>();
  const { pathname } = useLocation();

  const openSidebarWithMessage = (message: TopicMessage) => {
    setMessage(message);
    openSidebar();
  };

  const handleCloseSidebar = () => {
    clearMessage();
    closeSidebar();
  };

  const navigate = useNavigate();
  const deleteTopic = useDeleteTopic(clusterName);
  const recreateTopic = useRecreateTopic({ clusterName, topicName });
  const { data, error, isSuccess, refetch, isLoading, isRefetching } =
    useTopicDetails({ clusterName, topicName }, { retry: false });
  const { data: connectors = [] } = useTopicConnectors({
    clusterName,
    topicName,
  });

  const { isReadOnly, isTopicDeletionAllowed, hasAclViewConfigured } =
    React.useContext(ClusterContext);

  const deleteTopicHandler = async () => {
    await deleteTopic.mutateAsync(topicName);
    navigate(clusterTopicsPath(clusterName));
  };

  const clearMessages = useClearTopicMessages(clusterName);
  const clearTopicMessagesHandler = async () => {
    await clearMessages.mutateAsync(topicName);
  };
  const canCleanup = data?.cleanUpPolicy === CleanUpPolicy.DELETE;
  const isConnectorsAvailable = connectors.length > 0;

  return (
    <>
      <ResourcePageHeading
        text={topicName}
        backText="Topic 列表"
        backTo={clusterTopicsPath(clusterName)}
        documentTitle={getTopicPageTitle(pathname, clusterName, topicName)}
      >
        <ActionButton
          buttonSize="M"
          buttonType="primary"
          onClick={openSidebar}
          disabled={isReadOnly}
          permission={{
            resource: ResourceType.TOPIC,
            action: Action.MESSAGES_PRODUCE,
            value: topicName,
          }}
        >
          发送消息
        </ActionButton>
        <Dropdown disabled={isReadOnly || data?.internal}>
          <ActionDropdownItem
            onClick={() => navigate(clusterTopicEditRelativePath)}
            permission={{
              resource: ResourceType.TOPIC,
              action: Action.EDIT,
              value: topicName,
            }}
          >
            编辑设置
            <DropdownItemHint>
              注意，此操作将造成
              <br />
              不可逆的影响。
            </DropdownItemHint>
          </ActionDropdownItem>

          <ActionDropdownItem
            onClick={clearTopicMessagesHandler}
            confirm="确认清空此 Topic 的消息？此操作无法撤销。"
            disabled={!canCleanup}
            danger
            permission={{
              resource: ResourceType.TOPIC,
              action: Action.MESSAGES_DELETE,
              value: topicName,
            }}
          >
            清空消息
            <DropdownItemHint>
              仅支持清空采用
              <br />
              delete 策略的 Topic
            </DropdownItemHint>
          </ActionDropdownItem>

          <ActionDropdownItem
            onClick={recreateTopic.mutateAsync}
            confirm={
              <>
                确认重建 <b>{topicName}</b> ？原有消息将丢失。
              </>
            }
            danger
            permission={{
              resource: ResourceType.TOPIC,
              action: [Action.MESSAGES_READ, Action.CREATE, Action.DELETE],
              value: topicName,
            }}
          >
            重建 Topic
          </ActionDropdownItem>
          <ActionDropdownItem
            onClick={deleteTopicHandler}
            confirm={
              <>
                确认删除 <b>{topicName}</b> ？原有消息将丢失。
              </>
            }
            disabled={!isTopicDeletionAllowed}
            danger
            permission={{
              resource: ResourceType.TOPIC,
              action: Action.DELETE,
              value: topicName,
            }}
          >
            删除 Topic
            {!isTopicDeletionAllowed && (
              <DropdownItemHint>
                Broker 已禁止删除 Topic
                <br />
                （delete.topic.enable = false）
              </DropdownItemHint>
            )}
          </ActionDropdownItem>
        </Dropdown>
      </ResourcePageHeading>

      {(isLoading || isRefetching) && <PageLoader />}

      {error && (
        <ErrorPage
          status={error.status}
          onClick={refetch}
          resourceName={topicName}
        />
      )}

      {isSuccess && (
        <>
          <Navbar role="navigation">
            <NavLink
              to="."
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              end
            >
              概览
            </NavLink>
            <ActionNavLink
              to={clusterTopicMessagesRelativePath}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              permission={{
                resource: ResourceType.TOPIC,
                action: Action.MESSAGES_READ,
                value: topicName,
              }}
            >
              消息
            </ActionNavLink>
            <NavLink
              to={clusterTopicConsumerGroupsRelativePath}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              消费组（Consumer Group）
            </NavLink>
            <NavLink
              to={clusterTopicSettingsRelativePath}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              设置
            </NavLink>
            <ActionNavLink
              to={clusterTopicStatisticsRelativePath}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              permission={{
                resource: ResourceType.TOPIC,
                action: Action.ANALYSIS_VIEW,
                value: topicName,
              }}
            >
              统计
            </ActionNavLink>
            {hasAclViewConfigured && (
              <ActionNavLink
                to={clusterTopicAclsRelativePath}
                className={({ isActive }) => (isActive ? 'is-active' : '')}
                permission={{
                  resource: ResourceType.ACL,
                  action: Action.VIEW,
                }}
              >
                ACL 授权
              </ActionNavLink>
            )}
            {isConnectorsAvailable && (
              <ActionNavLink
                to={clusterTopicConnectorsRelativePath}
                className={({ isActive }) => (isActive ? 'is-active' : '')}
                permission={{
                  resource: ResourceType.TOPIC,
                  action: Action.VIEW,
                  value: topicName,
                }}
              >
                连接器
              </ActionNavLink>
            )}
          </Navbar>
          <TopicActionsProvider openSidebarWithMessage={openSidebarWithMessage}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route index element={<Overview />} />
                <Route
                  path={clusterTopicMessagesRelativePath}
                  element={<Messages />}
                />
                <Route
                  path={clusterTopicSettingsRelativePath}
                  element={<Settings />}
                />
                <Route
                  path={clusterTopicConsumerGroupsRelativePath}
                  element={<TopicConsumerGroups />}
                />
                <Route
                  path={clusterTopicStatisticsRelativePath}
                  element={<Statistics />}
                />
                <Route
                  path={clusterTopicAclsRelativePath}
                  element={
                    hasAclViewConfigured ? (
                      <Acls />
                    ) : (
                      <p>当前集群未提供 ACL 查询能力</p>
                    )
                  }
                />
                {isConnectorsAvailable && (
                  <Route
                    path={clusterTopicConnectorsRelativePath}
                    element={<Connectors connectors={connectors} />}
                  />
                )}
                <Route path={clusterTopicEditRelativePath} element={<Edit />} />
              </Routes>
            </Suspense>
          </TopicActionsProvider>
        </>
      )}
      <SlidingSidebar
        open={isSidebarOpen}
        onClose={handleCloseSidebar}
        title="发送消息"
      >
        <Suspense fallback={<PageLoader />}>
          <SendMessage
            key={messageData ? 'with-message' : 'empty'}
            closeSidebar={closeSidebar}
            messageData={messageData}
          />
        </Suspense>
      </SlidingSidebar>
    </>
  );
};

export default Topic;
