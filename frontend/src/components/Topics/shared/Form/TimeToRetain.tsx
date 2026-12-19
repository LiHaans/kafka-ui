import type { TopicConfig } from 'generated-sources';
import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import React from 'react';
import { formatDuration } from 'components/common/DurationFormatted/utils';
import { useFormContext } from 'react-hook-form';
import { ErrorMessage } from '@hookform/error-message';
import { MILLISECONDS_IN_SECOND } from 'lib/constants';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import Input from 'components/common/Input/Input';
import { FormError } from 'components/common/Input/Input.styled';

import * as S from './TopicForm.styled';
import TimeToRetainBtns from './TimeToRetainBtns';

interface Props {
  isSubmitting: boolean;
  config?: TopicConfig;
}

const TimeToRetain: React.FC<Props> = ({ isSubmitting, config }) => {
  const {
    watch,
    formState: { errors },
  } = useFormContext();

  const name = 'retentionMs';
  const watchedValue = watch(name) ?? '';

  const valueHint = React.useMemo(() => {
    const value = parseInt(watchedValue, 10);
    return value >= MILLISECONDS_IN_SECOND ? formatDuration(value) : false;
  }, [watchedValue]);

  return (
    <>
      <S.Label>
        <InputLabel htmlFor="timeToRetain">数据保留时长（毫秒）</InputLabel>
        <ParameterHelp domain="topic" param="retention.ms" config={config} />
        {valueHint && <span>{valueHint}</span>}
      </S.Label>
      <Input
        id="timeToRetain"
        type="number"
        placeholder="数据保留时长（毫秒）"
        name={name}
        hookFormOptions={{
          min: { value: -1, message: '必须大于或等于 -1' },
        }}
        disabled={isSubmitting}
      />

      <FormError>
        <ErrorMessage errors={errors} name={name} />
      </FormError>

      <TimeToRetainBtns name={name} value={watchedValue} />
    </>
  );
};

export default TimeToRetain;
