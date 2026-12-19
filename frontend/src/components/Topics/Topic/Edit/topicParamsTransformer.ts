import {
  MILLISECONDS_IN_WEEK,
  TOPIC_CUSTOM_PARAMS_PREFIX,
} from 'lib/constants';
import {
  configFields,
  TopicConfigParams,
  TopicFormData,
  TopicFormDataRaw,
} from 'lib/interfaces/topic';
import { getCleanUpPolicyValue } from 'components/Topics/shared/Form/TopicForm';
import { Topic, TopicConfig } from 'generated-sources';

export const TOPIC_EDIT_FORM_DEFAULT_PROPS = {
  partitions: 1,
  replicationFactor: 1,
  minInSyncReplicas: 1,
  cleanupPolicy: 'delete',
  retentionBytes: -1,
  retentionMs: MILLISECONDS_IN_WEEK,
  maxMessageBytes: 1000012,
  customParams: [],
};

const mainKeys = new Set(Object.values(configFields));

export const getValue = (
  config: TopicConfig[],
  fieldName: string,
  defaultValue?: number
) => {
  const value = config.find(({ name }) => name === fieldName)?.value;
  if (value === undefined || value === null || value === '')
    return defaultValue;
  return Number.isSafeInteger(Number(value)) ? Number(value) : value;
};

const topicParamsTransformer = (topic?: Topic, config?: TopicConfig[]) => {
  if (!config || !topic) {
    return TOPIC_EDIT_FORM_DEFAULT_PROPS;
  }

  const customParams = config
    .filter(
      ({ name, value, defaultValue, source, isSensitive }) =>
        !isSensitive &&
        !mainKeys.has(name) &&
        (source ? source === 'DYNAMIC_TOPIC_CONFIG' : value !== defaultValue)
    )
    .map(({ name, value }) => ({ name, value }));

  return {
    ...TOPIC_EDIT_FORM_DEFAULT_PROPS,
    name: topic.name,
    replicationFactor: topic.replicationFactor,
    partitions:
      topic.partitionCount || TOPIC_EDIT_FORM_DEFAULT_PROPS.partitions,
    cleanupPolicy:
      getCleanUpPolicyValue(topic.cleanUpPolicy) ||
      TOPIC_EDIT_FORM_DEFAULT_PROPS.cleanupPolicy,
    maxMessageBytes: getValue(config, 'max.message.bytes', 1000012),
    minInSyncReplicas: getValue(config, 'min.insync.replicas', 1),
    retentionBytes: getValue(config, 'retention.bytes', -1),
    retentionMs: getValue(config, 'retention.ms', MILLISECONDS_IN_WEEK),

    [TOPIC_CUSTOM_PARAMS_PREFIX]: customParams,
  };
};
// The update endpoint replaces the set of dynamic overrides. Preserve exact
// values (including 64-bit integers) and omit unchanged inherited settings.
export function prepareUpdate(
  data: TopicFormData,
  initial: ReturnType<typeof topicParamsTransformer>,
  configs: TopicConfigParams
): TopicFormDataRaw {
  const values = Object.entries(configFields).flatMap<
    [string, string | number | undefined]
  >(([field, name]) => {
    const k = field as keyof typeof configFields;
    if (String(data[k]) !== String(initial[k]) && data[k] !== undefined)
      return [[k, data[k]]];
    const current = configs[name];
    return current?.source === 'DYNAMIC_TOPIC_CONFIG' && !current.isSensitive
      ? [[k, current.value]]
      : [];
  });
  return { ...Object.fromEntries(values), customParams: data.customParams };
}
export default topicParamsTransformer;
