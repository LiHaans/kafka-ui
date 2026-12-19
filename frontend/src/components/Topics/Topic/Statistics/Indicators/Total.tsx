import React from 'react';
import * as Metrics from 'components/common/Metrics';
import { TopicAnalysisStats } from 'generated-sources';
import { formatTimestamp } from 'lib/dateTimeHelpers';
import { useTimezone } from 'lib/hooks/useTimezones';

const Total: React.FC<TopicAnalysisStats> = ({
  totalMsgs,
  minOffset,
  maxOffset,
  minTimestamp,
  maxTimestamp,
  nullKeys,
  nullValues,
  approxUniqKeys,
  approxUniqValues,
}) => {
  const { currentTimezone } = useTimezone();
  const offsets =
    minOffset === undefined || maxOffset === undefined
      ? '未知'
      : `${minOffset} - ${maxOffset}`;
  const timestamps =
    minTimestamp === undefined || maxTimestamp === undefined
      ? '未知'
      : `${formatTimestamp({ timestamp: minTimestamp, timezone: currentTimezone.value })} - ${formatTimestamp({ timestamp: maxTimestamp, timezone: currentTimezone.value })}`;

  return (
    <Metrics.Section title="消息">
      <Metrics.Indicator label="总数">{totalMsgs ?? 0}</Metrics.Indicator>
      <Metrics.Indicator label="Offset 范围">{offsets}</Metrics.Indicator>
      <Metrics.Indicator label="时间戳范围">{timestamps}</Metrics.Indicator>
      <Metrics.Indicator label="空 Key">{nullKeys ?? 0}</Metrics.Indicator>
      <Metrics.Indicator label="唯一 Key" title="估算的唯一 Key 数量">
        {approxUniqKeys ?? 0}
      </Metrics.Indicator>
      <Metrics.Indicator label="空 Value">{nullValues ?? 0}</Metrics.Indicator>
      <Metrics.Indicator label="唯一 Value" title="估算的唯一 Value 数量">
        {approxUniqValues ?? 0}
      </Metrics.Indicator>
    </Metrics.Section>
  );
};

export default Total;
