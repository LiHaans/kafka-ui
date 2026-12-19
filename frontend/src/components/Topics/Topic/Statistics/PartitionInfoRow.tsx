import React from 'react';
import { Row } from '@tanstack/react-table';
import Heading from 'components/common/heading/Heading.styled';
import BytesFormatted from 'components/common/BytesFormatted/BytesFormatted';
import {
  List,
  Label,
} from 'components/common/PropertiesList/PropertiesList.styled';
import { TopicAnalysisStats } from 'generated-sources';
import { formatTimestamp } from 'lib/dateTimeHelpers';
import { useTimezone } from 'lib/hooks/useTimezones';

import * as S from './Statistics.styles';

const PartitionInfoRow: React.FC<{ row: Row<TopicAnalysisStats> }> = ({
  row,
}) => {
  const {
    totalMsgs,
    minTimestamp,
    maxTimestamp,
    nullKeys,
    nullValues,
    approxUniqKeys,
    approxUniqValues,
    keySize,
    valueSize,
  } = row.original;

  const { currentTimezone } = useTimezone();

  return (
    <S.PartitionInfo>
      <div>
        <Heading level={4}>分区统计</Heading>
        <List>
          <Label>消息总数</Label>
          <span>{totalMsgs}</span>
          <Label>总大小</Label>
          <BytesFormatted value={(keySize?.sum || 0) + (valueSize?.sum || 0)} />
          <Label>最早时间戳</Label>
          <span>
            {formatTimestamp({
              timestamp: minTimestamp,
              timezone: currentTimezone.value,
            })}
          </span>
          <Label>最晚时间戳</Label>
          <span>
            {formatTimestamp({
              timestamp: maxTimestamp,
              timezone: currentTimezone.value,
            })}
          </span>
          <Label>空 Key 数量</Label>
          <span>{nullKeys}</span>
          <Label>空 Value 数量</Label>
          <span>{nullValues}</span>
          <Label>估算唯一 Key 数量</Label>
          <span>{approxUniqKeys}</span>
          <Label>估算唯一 Value 数量</Label>
          <span>{approxUniqValues}</span>
        </List>
      </div>
      <div>
        <Heading level={4}>Key 大小</Heading>
        <List>
          <Label>Key 总大小</Label>
          <BytesFormatted value={keySize?.sum} />
          <Label>最小 Key 大小</Label>
          <BytesFormatted value={keySize?.min} />
          <Label>最大 Key 大小</Label>
          <BytesFormatted value={keySize?.max} />
          <Label>平均 Key 大小</Label>
          <BytesFormatted value={keySize?.avg} />
          <Label>第 50 百分位</Label>
          <BytesFormatted value={keySize?.prctl50} />
          <Label>第 75 百分位</Label>
          <BytesFormatted value={keySize?.prctl75} />
          <Label>第 95 百分位</Label>
          <BytesFormatted value={keySize?.prctl95} />
          <Label>第 99 百分位</Label>
          <BytesFormatted value={keySize?.prctl99} />
          <Label>第 99.9 百分位</Label>
          <BytesFormatted value={keySize?.prctl999} />
        </List>
      </div>
      <div>
        <Heading level={4}>Value 大小</Heading>
        <List>
          <Label>Value 总大小</Label>
          <BytesFormatted value={valueSize?.sum} />
          <Label>最小 Value 大小</Label>
          <BytesFormatted value={valueSize?.min} />
          <Label>最大 Value 大小</Label>
          <BytesFormatted value={valueSize?.max} />
          <Label>平均 Value 大小</Label>
          <BytesFormatted value={valueSize?.avg} />
          <Label>第 50 百分位</Label>
          <BytesFormatted value={valueSize?.prctl50} />
          <Label>第 75 百分位</Label>
          <BytesFormatted value={valueSize?.prctl75} />
          <Label>第 95 百分位</Label>
          <BytesFormatted value={valueSize?.prctl95} />
          <Label>第 99 百分位</Label>
          <BytesFormatted value={valueSize?.prctl99} />
          <Label>第 99.9 百分位</Label>
          <BytesFormatted value={valueSize?.prctl999} />
        </List>
      </div>
    </S.PartitionInfo>
  );
};

export default PartitionInfoRow;
