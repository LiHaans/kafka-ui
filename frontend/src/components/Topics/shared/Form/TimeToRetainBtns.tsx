import React from 'react';
import { MILLISECONDS_IN_DAY, MILLISECONDS_IN_HOUR } from 'lib/constants';
import styled from 'styled-components';

import TimeToRetainBtn from './TimeToRetainBtn';

export interface Props {
  name: string;
  value: string;
}

const TimeToRetainBtnsWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 8px;
`;

const TimeToRetainBtns: React.FC<Props> = ({ name }) => (
  <TimeToRetainBtnsWrapper>
    <TimeToRetainBtn
      text="1 小时"
      inputName={name}
      value={MILLISECONDS_IN_HOUR}
    />
    <TimeToRetainBtn
      text="3 小时"
      inputName={name}
      value={MILLISECONDS_IN_HOUR * 3}
    />
    <TimeToRetainBtn
      text="6 小时"
      inputName={name}
      value={MILLISECONDS_IN_HOUR * 6}
    />
    <TimeToRetainBtn
      text="12 小时"
      inputName={name}
      value={MILLISECONDS_IN_HOUR * 12}
    />
    <TimeToRetainBtn text="1 天" inputName={name} value={MILLISECONDS_IN_DAY} />
    <TimeToRetainBtn
      text="2 天"
      inputName={name}
      value={MILLISECONDS_IN_DAY * 2}
    />
    <TimeToRetainBtn
      text="7 天"
      inputName={name}
      value={MILLISECONDS_IN_DAY * 7}
    />
    <TimeToRetainBtn
      text="4 周"
      inputName={name}
      value={MILLISECONDS_IN_DAY * 7 * 4}
    />
  </TimeToRetainBtnsWrapper>
);

export default TimeToRetainBtns;
