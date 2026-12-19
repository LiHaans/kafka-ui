import React from 'react';
import * as Metrics from 'components/common/Metrics';
import { TopicAnalysisSizeStats } from 'generated-sources';
import BytesFormatted from 'components/common/BytesFormatted/BytesFormatted';

const SizeStats: React.FC<{
  stats: TopicAnalysisSizeStats;
  title: string;
}> = ({
  stats: { sum, min, max, avg, prctl50, prctl75, prctl95, prctl99, prctl999 },
  title,
}) => (
  <Metrics.Section title={title}>
    <Metrics.Indicator label="总大小">
      <BytesFormatted value={sum} />
    </Metrics.Indicator>
    <Metrics.Indicator label="最小大小">
      <BytesFormatted value={min} />
    </Metrics.Indicator>
    <Metrics.Indicator label="最大大小">
      <BytesFormatted value={max} />
    </Metrics.Indicator>
    <Metrics.Indicator label="平均 Key 大小">
      <BytesFormatted value={avg} />
    </Metrics.Indicator>
    <Metrics.Indicator label="第 50 百分位">
      <BytesFormatted value={prctl50} />
    </Metrics.Indicator>
    <Metrics.Indicator label="第 75 百分位">
      <BytesFormatted value={prctl75} />
    </Metrics.Indicator>
    <Metrics.Indicator label="第 95 百分位">
      <BytesFormatted value={prctl95} />
    </Metrics.Indicator>
    <Metrics.Indicator label="第 99 百分位">
      <BytesFormatted value={prctl99} />
    </Metrics.Indicator>
    <Metrics.Indicator label="第 99.9 百分位">
      <BytesFormatted value={prctl999} />
    </Metrics.Indicator>
  </Metrics.Section>
);

export default SizeStats;
