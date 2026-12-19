import React from 'react';
import Tooltip from 'components/common/Tooltip/Tooltip';
import InfoIcon from 'components/common/Icons/InfoIcon';

import * as S from './SkewHeader.styled';

const SkewHeader: React.FC = () => (
  <S.CellWrapper>
    副本分布偏差
    <Tooltip value={<InfoIcon />} content="与各 Broker 平均值的偏差" />
  </S.CellWrapper>
);

export default SkewHeader;
