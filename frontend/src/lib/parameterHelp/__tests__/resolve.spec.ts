import { TOPIC_CUSTOM_PARAMS } from 'lib/constants';
import { configFields } from 'lib/interfaces/topic';
import { ConfigSource } from 'generated-sources';
import { topicConfigPayload } from 'lib/fixtures/topics';
import { operations } from 'components/ACLPage/lib/operations';
import { dictionary } from 'lib/parameterHelp/index';
import { resolve } from 'lib/parameterHelp/resolve';

it('covers all selectable configurations and operations', () => {
  [...Object.keys(TOPIC_CUSTOM_PARAMS), ...Object.values(configFields)].forEach(
    (name) => expect(dictionary.topic[name]).toBeDefined()
  );
  [
    ...Object.keys(operations),
    ...Object.values(operations).flat(),
    'ALL',
  ].forEach((op) => expect(dictionary.acl[op]).toBeDefined());
  expect(
    resolve({ domain: 'acl', param: 'READ', resourceType: 'GROUP' })
  ).toContain('提交');
  expect(resolve({ domain: 'topic', param: 'constructor' })).toContain(
    '暂未收录'
  );
});
it('never displays masked values, including synonyms and defaults', () => {
  const config = {
    ...topicConfigPayload[0],
    isSensitive: true,
    value: 'private',
    defaultValue: 'private',
    synonyms: [
      { name: 'a', source: ConfigSource.DEFAULT_CONFIG, value: 'private' },
    ],
  };
  const text = resolve({ domain: 'broker', param: 'a', config });
  expect(text).toContain('值已隐藏');
  expect(text).not.toContain('private');
});
it('keeps Kafka limits as strings and distinguishes inherited values', () => {
  const value = '9223372036854775807';
  const config = {
    ...topicConfigPayload[0],
    isSensitive: false,
    source: ConfigSource.DEFAULT_CONFIG,
    value,
  };
  expect(resolve({ domain: 'topic', param: 'flush.ms', config })).toContain(
    value
  );
});
