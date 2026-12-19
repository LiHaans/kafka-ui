import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import React, { useRef } from 'react';
import { ErrorMessage } from '@hookform/error-message';
import { TOPIC_CUSTOM_PARAMS } from 'lib/constants';
import { FieldArrayWithId, useFormContext, Controller } from 'react-hook-form';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import { FormError } from 'components/common/Input/Input.styled';
import Input from 'components/common/Input/Input';
import IconButtonWrapper from 'components/common/Icons/IconButtonWrapper';
import CloseCircleIcon from 'components/common/Icons/CloseCircleIcon';
import * as C from 'components/Topics/shared/Form/TopicForm.styled';
import InputWithOptions from 'components/common/InputWithOptions/InputWithOptions';
import { TopicConfigParams, TopicFormData } from 'lib/interfaces/topic';

import * as S from './CustomParams.styled';

export interface Props {
  config?: TopicConfigParams;
  isDisabled: boolean;
  index: number;
  existingFields: string[];
  field: FieldArrayWithId<TopicFormData, 'customParams', 'id'>;
  remove: (index: number) => void;
}

const CustomParamField: React.FC<Props> = ({
  field,
  isDisabled,
  index,
  remove,
  config,
  existingFields,
}) => {
  const {
    formState: { errors },
    setValue,
    watch,
    trigger,
    control,
  } = useFormContext<TopicFormData>();
  const nameValue = watch(`customParams.${index}.name`);
  const prevName = useRef(nameValue);

  const options = Object.keys(TOPIC_CUSTOM_PARAMS)
    .filter((key) => !config || key !== 'retention.bytes')
    .sort()
    .map((option) => ({
      value: option,
      label: option,
      disabled:
        (config &&
          (config[option]?.isReadOnly || config[option]?.isSensitive)) ||
        existingFields.includes(option),
    }));

  React.useEffect(() => {
    if (nameValue !== prevName.current) {
      prevName.current = nameValue;
      setValue(
        `customParams.${index}.value`,
        nameValue !== 'retention.bytes' &&
          Object.hasOwn(TOPIC_CUSTOM_PARAMS, nameValue)
          ? TOPIC_CUSTOM_PARAMS[nameValue]
          : '',
        {
          shouldValidate: !!TOPIC_CUSTOM_PARAMS[nameValue],
        }
      );
    }
  }, [index, nameValue, setValue]);

  return (
    <C.Column>
      <div>
        <InputLabel>自定义参数 *</InputLabel>
        <ParameterHelp
          domain="topic"
          param={nameValue || '自定义参数'}
          config={config?.[nameValue]}
          initial={
            nameValue !== 'retention.bytes' &&
            Object.hasOwn(TOPIC_CUSTOM_PARAMS, nameValue)
              ? TOPIC_CUSTOM_PARAMS[nameValue]
              : undefined
          }
        />
        {nameValue === 'unclean.leader.election.enable' && (
          <strong role="alert">开启可能丢失已确认的数据</strong>
        )}
        <Controller
          control={control}
          name={`customParams.${index}.name`}
          render={({ field: { name, onChange, value } }) => (
            <InputWithOptions
              value={value}
              options={options}
              name={name}
              onChange={(s) => {
                onChange(s);
                trigger('customParams');
              }}
              minWidth="270px"
              placeholder="请选择"
            />
          )}
        />
        <FormError>
          <ErrorMessage
            errors={errors}
            name={`customParams.${index}.name` as const}
          />
        </FormError>
      </div>
      <div>
        <InputLabel>值 *</InputLabel>
        <Input
          name={`customParams.${index}.value` as const}
          placeholder="值"
          defaultValue={field.value}
          autoComplete="off"
          disabled={isDisabled}
        />
        <FormError>
          <ErrorMessage
            errors={errors}
            name={`customParams.${index}.value` as const}
          />
        </FormError>
      </div>

      <S.DeleteButtonWrapper>
        <IconButtonWrapper
          onClick={() => remove(index)}
          onKeyDown={(e: React.KeyboardEvent) =>
            e.code === 'Space' && remove(index)
          }
          title={`删除自定义参数 ${index}`}
        >
          <CloseCircleIcon aria-hidden />
        </IconButtonWrapper>
      </S.DeleteButtonWrapper>
    </C.Column>
  );
};

export default React.memo(CustomParamField);
