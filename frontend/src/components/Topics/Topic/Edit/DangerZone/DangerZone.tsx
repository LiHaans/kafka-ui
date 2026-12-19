import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import { ErrorMessage } from '@hookform/error-message';
import { Button } from 'components/common/Button/Button';
import Input from 'components/common/Input/Input';
import { FormError } from 'components/common/Input/Input.styled';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { RouteParamsClusterTopic } from 'lib/paths';
import useAppParams from 'lib/hooks/useAppParams';
import { useConfirm } from 'lib/hooks/useConfirm';
import {
  useIncreaseTopicPartitionsCount,
  useUpdateTopicReplicationFactor,
} from 'lib/hooks/api/topics';

import * as S from './DangerZone.styled';

export interface DangerZoneProps {
  defaultPartitions: number;
  defaultReplicationFactor: number;
}

const DangerZone: React.FC<DangerZoneProps> = ({
  defaultPartitions,
  defaultReplicationFactor,
}) => {
  const params = useAppParams<RouteParamsClusterTopic>();
  const increaseTopicPartitionsCount = useIncreaseTopicPartitionsCount(params);
  const updateTopicReplicationFactor = useUpdateTopicReplicationFactor(params);

  const partitionsMethods = useForm({
    defaultValues: {
      partitions: defaultPartitions,
    },
  });

  const replicationFactorMethods = useForm({
    defaultValues: {
      replicationFactor: defaultReplicationFactor,
    },
  });

  const confirm = useConfirm();
  const validatePartitions = ({ partitions }: { partitions: number }) => {
    if (partitions <= defaultPartitions) {
      partitionsMethods.setError('partitions', {
        type: 'manual',
        message: '分区数量只能增加！',
      });
      return;
    }
    confirm(
      `确认将分区数增至 ${partitions}？分区数量无法减少，按 Key 路由的结果可能改变。`,
      () => increaseTopicPartitionsCount.mutateAsync(partitions)
    );
  };
  const validateReplicationFactor = ({
    replicationFactor,
  }: {
    replicationFactor: number;
  }) =>
    confirm(`确认将副本因子改为 ${replicationFactor}？`, () =>
      updateTopicReplicationFactor.mutateAsync(replicationFactor)
    );

  return (
    <S.Wrapper>
      <S.Title>高风险操作</S.Title>
      <S.Warning>变更可能影响可用性及消息顺序，请先确认影响范围。</S.Warning>
      <div>
        <FormProvider {...partitionsMethods}>
          <S.Form
            onSubmit={partitionsMethods.handleSubmit(validatePartitions)}
            aria-label="修改分区数"
          >
            <div>
              <InputLabel htmlFor="partitions">分区数 *</InputLabel>
              <ParameterHelp domain="topic" param="partitions" />
              <Input
                inputSize="M"
                type="number"
                id="partitions"
                name="partitions"
                hookFormOptions={{
                  valueAsNumber: true,
                  validate: (v) =>
                    (Number.isInteger(v) && v > 0) || '请输入正整数',
                  required: '请输入分区数',
                }}
                placeholder="分区数"
              />
            </div>
            <div>
              <Button
                buttonType="primary"
                buttonSize="M"
                type="submit"
                disabled={!partitionsMethods.formState.isDirty}
              >
                提交
              </Button>
            </div>
          </S.Form>
        </FormProvider>
        <FormError>
          <ErrorMessage
            errors={partitionsMethods.formState.errors}
            name="partitions"
          />
        </FormError>
        <FormProvider {...replicationFactorMethods}>
          <S.Form
            onSubmit={replicationFactorMethods.handleSubmit(
              validateReplicationFactor
            )}
            aria-label="修改副本因子"
          >
            <div>
              <InputLabel htmlFor="replicationFactor">副本因子 *</InputLabel>
              <ParameterHelp domain="topic" param="replicationFactor" />
              <Input
                id="replicationFactor"
                inputSize="M"
                type="number"
                placeholder="副本因子"
                name="replicationFactor"
                hookFormOptions={{
                  valueAsNumber: true,
                  validate: (v) =>
                    (Number.isInteger(v) && v > 0) || '请输入正整数',
                  required: '请输入副本因子',
                }}
              />
            </div>
            <div>
              <Button
                buttonType="primary"
                buttonSize="M"
                type="submit"
                disabled={!replicationFactorMethods.formState.isDirty}
              >
                提交
              </Button>
            </div>
          </S.Form>
        </FormProvider>
        <FormError>
          <ErrorMessage
            errors={replicationFactorMethods.formState.errors}
            name="replicationFactor"
          />
        </FormError>
      </div>
    </S.Wrapper>
  );
};

export default DangerZone;
