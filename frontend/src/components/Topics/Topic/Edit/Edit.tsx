import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import TopicForm from 'components/Topics/shared/Form/TopicForm';
import { RouteParamsClusterTopic } from 'lib/paths';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import { topicFormValidationSchema } from 'lib/yupExtended';
import useAppParams from 'lib/hooks/useAppParams';
import topicParamsTransformer, {
  TOPIC_EDIT_FORM_DEFAULT_PROPS,
  prepareUpdate,
} from 'components/Topics/Topic/Edit/topicParamsTransformer';
import { QUERY_REFETCH_LIMITED_OPTIONS } from 'lib/constants';
import {
  useTopicConfig,
  useTopicDetails,
  useUpdateTopic,
} from 'lib/hooks/api/topics';
import DangerZone from 'components/Topics/Topic/Edit/DangerZone/DangerZone';
import PageLoader from 'components/common/PageLoader/PageLoader';
import { ConfigSource, TopicConfig, Topic } from 'generated-sources';
import { TopicConfigByName, TopicFormData } from 'lib/interfaces/topic';

const overrides = (entries: TopicConfig[]) =>
  entries
    .filter((c) => c.source === ConfigSource.DYNAMIC_TOPIC_CONFIG)
    .map(({ name, value, isSensitive }) =>
      JSON.stringify([name, value, !!isSensitive])
    )
    .sort()
    .join('\n');
const driftMessage = '编辑期间动态配置已变更，请刷新页面后重新编辑。';

function EditForm({
  topic,
  topicConfig,
  refresh,
}: {
  topic: Topic;
  topicConfig: TopicConfig[];
  refresh: () => Promise<TopicConfig[] | undefined>;
}) {
  const { clusterName, topicName } = useAppParams<RouteParamsClusterTopic>();
  const updateTopic = useUpdateTopic({ clusterName, topicName });

  const [original] = React.useState(() => topicConfig);
  const defaultValues = React.useMemo(
    () => topicParamsTransformer(topic, original),
    [topic, original]
  );
  const [checkError, setCheckError] = React.useState('');
  const mounted = React.useRef(false);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const drifted =
    original !== topicConfig && overrides(original) !== overrides(topicConfig);

  const methods = useForm<TopicFormData>({
    defaultValues,
    context: { isEditing: true },
    resolver: yupResolver(topicFormValidationSchema),
    mode: 'onChange',
  });

  const navigate = useNavigate();

  const config: TopicConfigByName = {
    byName: {},
  };

  topicConfig.forEach((param) => {
    config.byName[param.name] = param;
  });
  const onSubmit = async (data: TopicFormData) => {
    // Saving replaces all dynamic overrides. Check for changes even when
    // the query has not refetched since the form was opened.
    setCheckError('');
    const latest = await refresh().catch(() => undefined);
    if (!mounted.current) return;
    if (!latest) {
      setCheckError('无法核对最新配置，已停止保存。请检查连接后重试。');
      return;
    }
    if (overrides(original) !== overrides(latest)) {
      setCheckError(driftMessage);
      return;
    }
    const newData = prepareUpdate(data, defaultValues, config.byName);
    try {
      await updateTopic.mutateAsync(newData);
      navigate('../');
    } catch {
      // do nothing
    }
  };

  if (drifted) return <p role="alert">{driftMessage}</p>;
  // The backend resets omitted dynamic entries. Never submit a masked value.
  if (
    topicConfig.some(
      (c) =>
        c.source === ConfigSource.DYNAMIC_TOPIC_CONFIG &&
        (c.isSensitive || c.value == null)
    )
  )
    return (
      <p role="alert">
        存在无法读取的动态配置，为避免重置原值，当前无法保存修改。
      </p>
    );
  return (
    <>
      {checkError && <p role="alert">{checkError}</p>}
      <FormProvider {...methods}>
        <TopicForm
          config={config.byName}
          topicName={topicName}
          retentionBytes={defaultValues.retentionBytes}
          inSyncReplicas={Number(defaultValues.minInSyncReplicas)}
          isSubmitting={methods.formState.isSubmitting || updateTopic.isPending}
          cleanUpPolicy={topic?.cleanUpPolicy}
          isEditing
          onSubmit={methods.handleSubmit(onSubmit)}
        />
      </FormProvider>
      {topic && (
        <DangerZone
          defaultPartitions={defaultValues.partitions}
          defaultReplicationFactor={
            defaultValues.replicationFactor ||
            TOPIC_EDIT_FORM_DEFAULT_PROPS.replicationFactor
          }
        />
      )}
    </>
  );
}

const Edit: React.FC = () => {
  const { clusterName, topicName } = useAppParams<RouteParamsClusterTopic>();
  const { data: topic, isError } = useTopicDetails(
    { clusterName, topicName },
    QUERY_REFETCH_LIMITED_OPTIONS
  );
  const {
    data: topicConfig,
    refetch,
    isError: configError,
  } = useTopicConfig({ clusterName, topicName }, QUERY_REFETCH_LIMITED_OPTIONS);
  if (isError || configError)
    return <p role="alert">无法获取 Topic 详情或配置，已暂停编辑。</p>;
  if (!topic) return <PageLoader />;
  return (
    <EditForm
      key={JSON.stringify([clusterName, topicName])}
      topic={topic}
      topicConfig={topicConfig}
      refresh={async () => (await refetch({ throwOnError: true })).data}
    />
  );
};

export default Edit;
