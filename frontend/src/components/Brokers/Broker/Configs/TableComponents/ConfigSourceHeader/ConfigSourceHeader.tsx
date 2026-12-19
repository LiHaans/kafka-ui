import React from 'react';
import Tooltip from 'components/common/Tooltip/Tooltip';
import InfoIcon from 'components/common/Icons/InfoIcon';
import { CONFIG_SOURCE_NAME_MAP } from 'components/Brokers/Broker/Configs/lib/constants';

import * as S from './ConfigSourceHeader.styled';

const tooltipContent = `${CONFIG_SOURCE_NAME_MAP.DYNAMIC_TOPIC_CONFIG} = 针对特定 Topic 的动态配置
${CONFIG_SOURCE_NAME_MAP.DYNAMIC_BROKER_LOGGER_CONFIG} = 特定 Broker 的动态日志配置
${CONFIG_SOURCE_NAME_MAP.DYNAMIC_BROKER_CONFIG} = 针对特定 Broker 的动态配置
${CONFIG_SOURCE_NAME_MAP.DYNAMIC_DEFAULT_BROKER_CONFIG} = 集群所有 Broker 共用的动态默认配置
${CONFIG_SOURCE_NAME_MAP.STATIC_BROKER_CONFIG} = Broker 启动时加载的静态配置（如 server.properties）
${CONFIG_SOURCE_NAME_MAP.DEFAULT_CONFIG} = 内置默认值
${CONFIG_SOURCE_NAME_MAP.UNKNOWN} = 来源未知，例如变更请求未提供来源`;

const ConfigSourceHeader = () => (
  <S.Source>
    来源
    <Tooltip
      value={<InfoIcon />}
      content={tooltipContent}
      placement="top-end"
    />
  </S.Source>
);

export default ConfigSourceHeader;
