import { getEditorText } from 'components/Brokers/utils/getEditorText';

import {
  brokerMetricsPayload,
  transformedBrokerMetricsPayload,
} from './fixtures';

describe('Get editor text', () => {
  it('returns error message when broker metrics is not defined', () => {
    expect(getEditorText(undefined)).toEqual('暂无指标数据');
  });
  it('returns transformed metrics text when broker logdirs metrics', () => {
    expect(getEditorText(brokerMetricsPayload)).toEqual(
      transformedBrokerMetricsPayload
    );
  });
});
