import React, { useState } from 'react';
import Input from 'components/common/Input/Input';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { FormError, InputHint } from 'components/common/Input/Input.styled';
import { ErrorMessage } from '@hookform/error-message';
import CloseCircleIcon from 'components/common/Icons/CloseCircleIcon';
import { Button } from 'components/common/Button/Button';
import PlusIcon from 'components/common/Icons/PlusIcon';
import * as S from 'widgets/ClusterConfigForm/ClusterConfigForm.styled';
import Heading from 'components/common/heading/Heading.styled';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import Checkbox from 'components/common/Checkbox/Checkbox';
import SectionHeader from 'widgets/ClusterConfigForm/common/SectionHeader';
import SSLForm from 'widgets/ClusterConfigForm/common/SSLForm';

const KafkaCluster: React.FC = () => {
  const { control, watch, setValue } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'bootstrapServers',
  });

  const [hasTrustStore, setHasTrustStore] = useState(false);

  const toggleSection = (section: string) => () => {
    setHasTrustStore((prevConfigOpen) => !prevConfigOpen);
    setValue(
      section,
      watch(section)
        ? { isActive: false }
        : {
            isActive: true,
            location: '',
            password: '',
          },
      { shouldValidate: true, shouldDirty: true, shouldTouch: true }
    );
  };

  return (
    <>
      <Heading level={3}>Kafka 集群</Heading>
      <Input
        label="集群名称 *"
        type="text"
        name="name"
        withError
        hint="用于在管理界面中区分不同集群"
      />
      <Checkbox
        name="readOnly"
        label="只读模式"
        hint="禁止对该集群执行写操作"
      />
      <div>
        <InputLabel htmlFor="bootstrapServers">引导服务器 *</InputLabel>
        <InputHint>要连接的 Kafka Broker 列表</InputHint>
        <S.GroupFieldWrapper>
          {fields.map((field, index) => (
            <S.BootstrapServer key={field.id}>
              <div>
                <Input
                  name={`bootstrapServers.${index}.host`}
                  placeholder="Host"
                  type="text"
                  inputSize="L"
                  withError
                />
              </div>
              <div>
                <Input
                  name={`bootstrapServers.${index}.port`}
                  placeholder="端口"
                  type="number"
                  positiveOnly
                  withError
                />
              </div>
              <S.BootstrapServerActions
                aria-label="删除属性"
                onClick={() => remove(index)}
              >
                <CloseCircleIcon aria-hidden />
              </S.BootstrapServerActions>
            </S.BootstrapServer>
          ))}
          <FormError>
            <ErrorMessage name="bootstrapServers" />
          </FormError>
          <div>
            <Button
              type="button"
              buttonSize="M"
              buttonType="secondary"
              onClick={() => append({ host: '', port: '' })}
            >
              <PlusIcon />
              添加引导服务器
            </Button>
          </div>
        </S.GroupFieldWrapper>
      </div>
      <hr />
      <SectionHeader
        title="信任库"
        addButtonText="配置信任库"
        adding={!hasTrustStore}
        onClick={toggleSection('truststore')}
      />
      {hasTrustStore && <SSLForm prefix="truststore" title="信任库" />}
    </>
  );
};
export default KafkaCluster;
