import React, { Suspense } from 'react';
import * as Metrics from 'components/common/Metrics';
import BytesFormatted from 'components/common/BytesFormatted/BytesFormatted';
import useAppParams from 'lib/hooks/useAppParams';
import {
  clusterBrokerMetricsPath,
  clusterBrokerMetricsRelativePath,
  clusterBrokerConfigsPath,
  ClusterBrokerParam,
  clusterBrokerPath,
  clusterBrokersPath,
  clusterBrokerConfigsRelativePath,
} from 'lib/paths';
import { useClusterStats } from 'lib/hooks/api/clusters';
import { useBrokers } from 'lib/hooks/api/brokers';
import { NavLink, Route, Routes } from 'react-router-dom';
import BrokerLogdir from 'components/Brokers/Broker/BrokerLogdir/BrokerLogdir';
import BrokerMetrics from 'components/Brokers/Broker/BrokerMetrics/BrokerMetrics';
import Navbar from 'components/common/Navigation/Navbar.styled';
import PageLoader from 'components/common/PageLoader/PageLoader';
import { ActionNavLink } from 'components/common/ActionComponent';
import { Action, ResourceType } from 'generated-sources';
import ResourcePageHeading from 'components/common/ResourcePageHeading/ResourcePageHeading';
import ErrorPage from 'components/ErrorPage/ErrorPage';

import Configs from './Configs/Configs';

const Broker: React.FC = () => {
  const { clusterName, brokerId } = useAppParams<ClusterBrokerParam>();

  const { data: clusterStats } = useClusterStats(clusterName);
  const {
    data: brokers,
    error,
    isSuccess,
    refetch,
    isLoading,
    isRefetching,
  } = useBrokers(clusterName);

  const brokerItem = brokers?.find(({ id }) => id === Number(brokerId));
  const brokerDiskUsage = clusterStats?.diskUsage?.find(
    (item) => item.brokerId === Number(brokerId)
  );

  return (
    <>
      <ResourcePageHeading
        text={`Broker ${brokerId}`}
        backTo={clusterBrokersPath(clusterName)}
        backText="Broker 列表"
      />

      {(isLoading || isRefetching) && <PageLoader />}

      {(error || brokerItem === undefined) && (
        <ErrorPage
          status={error?.status || 404}
          onClick={refetch}
          resourceName={`Broker ${brokerId}`}
        />
      )}

      {isSuccess && brokerItem !== undefined && (
        <>
          <Metrics.Wrapper>
            <Metrics.Section>
              <Metrics.Indicator label="日志段大小">
                <BytesFormatted
                  value={brokerDiskUsage?.segmentSize}
                  precision={2}
                />
              </Metrics.Indicator>
              <Metrics.Indicator label="日志段数量">
                {brokerDiskUsage?.segmentCount}
              </Metrics.Indicator>
              <Metrics.Indicator label="端口">
                {brokerItem?.port}
              </Metrics.Indicator>
              <Metrics.Indicator label="主机名">
                {brokerItem?.host}
              </Metrics.Indicator>
            </Metrics.Section>
          </Metrics.Wrapper>

          <Navbar role="navigation">
            <NavLink
              to={clusterBrokerPath(clusterName, brokerId)}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              end
            >
              日志目录
            </NavLink>
            <NavLink
              to={clusterBrokerConfigsPath(clusterName, brokerId)}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              配置
            </NavLink>
            <ActionNavLink
              to={clusterBrokerMetricsPath(clusterName, brokerId)}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              permission={{
                resource: ResourceType.CLUSTERCONFIG,
                action: Action.VIEW,
              }}
            >
              指标
            </ActionNavLink>
          </Navbar>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route index element={<BrokerLogdir />} />
              <Route
                path={clusterBrokerConfigsRelativePath}
                element={<Configs />}
              />
              <Route
                path={clusterBrokerMetricsRelativePath}
                element={<BrokerMetrics />}
              />
            </Routes>
          </Suspense>
        </>
      )}
    </>
  );
};

export default Broker;
