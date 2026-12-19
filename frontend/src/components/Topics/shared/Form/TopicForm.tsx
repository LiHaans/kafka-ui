import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { NOT_SET, BYTES_IN_GB } from 'lib/constants';
import { ErrorMessage } from '@hookform/error-message';
import Select from 'components/common/Select/Select';
import Input from 'components/common/Input/Input';
import { Button } from 'components/common/Button/Button';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import { FormError } from 'components/common/Input/Input.styled';
import { StyledForm } from 'components/common/Form/Form.styled';
import { clusterTopicPath } from 'lib/paths';
import { useNavigate } from 'react-router-dom';
import useAppParams from 'lib/hooks/useAppParams';
import { TopicConfigParams, TopicName } from 'lib/interfaces/topic';
import { ClusterName } from 'lib/interfaces/cluster';

import CustomParams from './CustomParams/CustomParams';
import TimeToRetain from './TimeToRetain';
import * as S from './TopicForm.styled';

export interface Props {
  config?: TopicConfigParams;
  topicName?: TopicName;
  partitionCount?: number;
  replicationFactor?: number;
  inSyncReplicas?: number;
  retentionBytes?: number | string;
  cleanUpPolicy?: string;
  isEditing?: boolean;
  isSubmitting: boolean;
  onSubmit: (e: React.BaseSyntheticEvent) => Promise<void>;
}

const CleanupPolicyOptions = [
  { value: 'delete', label: '删除' },
  { value: 'compact', label: '按 Key 压缩' },
  { value: 'compact,delete', label: '压缩并删除' },
];

export const getCleanUpPolicyValue = (cleanUpPolicy?: string) => {
  if (!cleanUpPolicy) return undefined;

  return CleanupPolicyOptions.find((option) => {
    return (
      option.value.toString().replace(/,/g, '_') ===
      cleanUpPolicy?.toLowerCase()
    );
  })?.value.toString();
};

const RetentionBytesOptions = [
  { value: NOT_SET, label: '不限容量（-1）' },
  { value: BYTES_IN_GB, label: '1 GiB' },
  { value: BYTES_IN_GB * 10, label: '10 GiB' },
  { value: BYTES_IN_GB * 20, label: '20 GiB' },
  { value: BYTES_IN_GB * 50, label: '50 GiB' },
];

const TopicForm: React.FC<Props> = ({
  config,
  retentionBytes,
  partitionCount,
  replicationFactor,
  inSyncReplicas,
  topicName,
  isEditing,
  isSubmitting,
  onSubmit,
  cleanUpPolicy,
}) => {
  const {
    control,
    formState: { errors, isDirty, isValid },
    reset,
    getValues,
    setValue,
    setFocus,
  } = useFormContext();
  const navigate = useNavigate();
  const { clusterName } = useAppParams<{ clusterName: ClusterName }>();
  const getCleanUpPolicy =
    getCleanUpPolicyValue(cleanUpPolicy) || CleanupPolicyOptions[0].value;

  const getRetentionBytes = retentionBytes ?? NOT_SET;
  const capacityOptions = RetentionBytesOptions.some(
    (o) => o.value === getRetentionBytes
  )
    ? RetentionBytesOptions
    : [
        ...RetentionBytesOptions,
        { value: getRetentionBytes, label: `${getRetentionBytes} 字节` },
      ];
  const addCapacity = () => {
    const entries = getValues('customParams') ?? [];
    let idx = entries.findIndex(
      (entry: { name: string }) => entry.name === 'retention.bytes'
    );
    if (idx < 0) {
      idx = entries.length;
      setValue(
        'customParams',
        [...entries, { name: 'retention.bytes', value: '' }],
        { shouldDirty: true, shouldValidate: true }
      );
    }
    requestAnimationFrame(() => setFocus(`customParams.${idx}.value`));
  };
  const onCancel = () => {
    reset();
    navigate(clusterTopicPath(clusterName, topicName));
  };

  return (
    <StyledForm onSubmit={onSubmit} aria-label="Topic 表单">
      <fieldset disabled={isSubmitting}>
        <fieldset>
          <S.Column>
            <S.NameField>
              <InputLabel htmlFor="topicFormName">Topic 名称 *</InputLabel>
              <ParameterHelp
                domain="topic"
                param="name"
                config={config?.name}
              />
              <Input
                id="topicFormName"
                disabled={isEditing}
                autoFocus
                name="name"
                placeholder="Topic 名称"
                defaultValue={topicName}
                autoComplete="off"
              />
              <FormError>
                <ErrorMessage errors={errors} name="name" />
              </FormError>
            </S.NameField>
          </S.Column>

          <S.Column>
            {!isEditing && (
              <div>
                <InputLabel htmlFor="topicFormNumberOfPartitions">
                  分区数 *
                </InputLabel>
                <ParameterHelp
                  domain="topic"
                  param="partitions"
                  initial={String(partitionCount ?? 1)}
                  config={config?.partitions}
                />
                <Input
                  id="topicFormNumberOfPartitions"
                  type="number"
                  placeholder="分区数"
                  defaultValue={partitionCount ?? 1}
                  min="1"
                  name="partitions"
                  positiveOnly
                  integerOnly
                />
                <FormError>
                  <ErrorMessage errors={errors} name="partitions" />
                </FormError>
              </div>
            )}

            <div>
              <InputLabel
                id="topicFormCleanupPolicyLabel"
                htmlFor="topicFormCleanupPolicy"
              >
                清理策略
              </InputLabel>
              <ParameterHelp
                domain="topic"
                param="cleanup.policy"
                config={config?.['cleanup.policy']}
                initial={getCleanUpPolicy}
              />
              <Controller
                defaultValue={getCleanUpPolicy}
                control={control}
                name="cleanupPolicy"
                render={({ field: { name, onChange, value } }) => (
                  <Select
                    id="topicFormCleanupPolicy"
                    disabled={isEditing}
                    aria-labelledby="topicFormCleanupPolicyLabel"
                    name={name}
                    value={value}
                    onChange={onChange}
                    minWidth="250px"
                    options={CleanupPolicyOptions}
                  />
                )}
              />
            </div>
          </S.Column>
        </fieldset>

        <S.Column>
          <div>
            <InputLabel htmlFor="topicFormMinInSyncReplicas">
              最小同步副本数
            </InputLabel>
            <ParameterHelp
              domain="topic"
              param="min.insync.replicas"
              initial={inSyncReplicas?.toString()}
              config={config?.['min.insync.replicas']}
            />
            <Input
              id="topicFormMinInSyncReplicas"
              type="number"
              placeholder="最小同步副本数"
              min="1"
              name="minInSyncReplicas"
              defaultValue={inSyncReplicas}
              positiveOnly
              integerOnly
            />
            <FormError>
              <ErrorMessage errors={errors} name="minInSyncReplicas" />
            </FormError>
          </div>
          {!isEditing && (
            <div>
              <InputLabel htmlFor="topicFormReplicationFactor">
                副本因子
              </InputLabel>
              <ParameterHelp
                domain="topic"
                param="replicationFactor"
                initial={replicationFactor?.toString()}
                config={config?.replicationFactor}
              />
              <Input
                id="topicFormReplicationFactor"
                type="number"
                placeholder="副本因子"
                min="1"
                name="replicationFactor"
                defaultValue={replicationFactor}
                positiveOnly
                integerOnly
              />
              <FormError>
                <ErrorMessage errors={errors} name="replicationFactor" />
              </FormError>
            </div>
          )}
        </S.Column>

        <S.Column>
          <div>
            <TimeToRetain
              isSubmitting={isSubmitting}
              config={config?.['retention.ms']}
            />
          </div>
        </S.Column>

        <S.Column>
          <div>
            <InputLabel
              id="topicFormRetentionBytesLabel"
              htmlFor="topicFormRetentionBytes"
            >
              单分区保留容量（{isEditing ? 'GiB' : '字节'}）
            </InputLabel>
            <ParameterHelp
              domain="topic"
              param="retention.bytes"
              config={config?.['retention.bytes']}
            />
            {isEditing ? (
              <Controller
                control={control}
                name="retentionBytes"
                defaultValue={getRetentionBytes}
                render={({ field: { name, onChange, value } }) => (
                  <Select
                    id="topicFormRetentionBytes"
                    aria-labelledby="topicFormRetentionBytesLabel"
                    name={name}
                    value={value}
                    onChange={onChange}
                    minWidth="100%"
                    options={capacityOptions}
                  />
                )}
              />
            ) : (
              <div>
                <Button
                  type="button"
                  buttonType="secondary"
                  buttonSize="M"
                  onClick={addCapacity}
                >
                  通过自定义参数设置
                </Button>
              </div>
            )}
          </div>

          <div>
            <InputLabel htmlFor="topicFormMaxMessageBytes">
              最大记录批大小（字节）
            </InputLabel>
            <ParameterHelp
              domain="topic"
              param="max.message.bytes"
              config={config?.['max.message.bytes']}
            />
            <S.MessageSizeInput
              id="topicFormMaxMessageBytes"
              type="number"
              placeholder="最大记录批大小"
              min="1"
              name="maxMessageBytes"
              positiveOnly
              integerOnly
            />
            <FormError>
              <ErrorMessage errors={errors} name="maxMessageBytes" />
            </FormError>
          </div>
        </S.Column>

        <S.CustomParamsHeading>自定义参数</S.CustomParamsHeading>
        <CustomParams
          config={config}
          isSubmitting={isSubmitting}
          isEditing={isEditing}
        />
        <S.ButtonWrapper>
          <Button
            type="button"
            buttonType="secondary"
            buttonSize="L"
            onClick={onCancel}
          >
            取消
          </Button>
          <Button
            type="submit"
            buttonType="primary"
            buttonSize="L"
            disabled={!isValid || isSubmitting || !isDirty}
          >
            {isEditing ? '更新 Topic' : '创建 Topic'}
          </Button>
        </S.ButtonWrapper>
      </fieldset>
    </StyledForm>
  );
};

export default TopicForm;
