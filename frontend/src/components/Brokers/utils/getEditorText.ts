import { BrokerMetrics } from 'generated-sources';

export const getEditorText = (metrics: BrokerMetrics | undefined): string =>
  metrics ? JSON.stringify(metrics) : '暂无指标数据';
