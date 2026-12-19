import * as React from 'react';
import * as S from 'widgets/ClusterConfigForm/ClusterConfigForm.styled';
import { Button } from 'components/common/Button/Button';
import Input from 'components/common/Input/Input';
import { useFieldArray, useFormContext } from 'react-hook-form';
import PlusIcon from 'components/common/Icons/PlusIcon';
import IconButtonWrapper from 'components/common/Icons/IconButtonWrapper';
import CloseCircleIcon from 'components/common/Icons/CloseCircleIcon';
import {
  FlexGrow1,
  FlexRow,
} from 'widgets/ClusterConfigForm/ClusterConfigForm.styled';
import SectionHeader from 'widgets/ClusterConfigForm/common/SectionHeader';

import PropertiesFields from './PropertiesFields';

const Serdes = () => {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'serde',
  });

  const handleAppend = () =>
    append({
      name: '',
      className: '',
      filePath: '',
      topicKeysPattern: '%s-key',
      topicValuesPattern: '%s-value',
    });
  const toggleConfig = () => (fields.length === 0 ? handleAppend() : remove());

  const hasFields = fields.length > 0;

  return (
    <>
      <SectionHeader
        title="序列化和反序列化"
        addButtonText="配置 SerDe"
        adding={!hasFields}
        onClick={toggleConfig}
      />
      {hasFields && (
        <S.GroupFieldWrapper>
          {fields.map((item, index) => (
            <div key={item.id}>
              <FlexRow>
                <FlexGrow1>
                  <Input
                    label="名称 *"
                    name={`serde.${index}.name`}
                    placeholder="名称"
                    type="text"
                    hint="SerDe 名称"
                    withError
                  />
                  <Input
                    label="类名 *"
                    name={`serde.${index}.className`}
                    placeholder="className"
                    type="text"
                    hint="SerDe 类名"
                    withError
                  />
                  <Input
                    label="文件路径 *"
                    name={`serde.${index}.filePath`}
                    placeholder="SerDe 文件路径"
                    type="text"
                    hint="SerDe 文件路径"
                    withError
                  />
                  <Input
                    label="Topic Key 匹配模式 *"
                    name={`serde.${index}.topicKeysPattern`}
                    placeholder="topicKeysPattern"
                    type="text"
                    hint="SerDe Topic Key 匹配模式"
                    withError
                  />
                  <Input
                    label="Topic Value 匹配模式 *"
                    name={`serde.${index}.topicValuesPattern`}
                    placeholder="topicValuesPattern"
                    type="text"
                    hint="SerDe Topic Value 匹配模式"
                    withError
                  />
                  <hr />
                  <PropertiesFields nestedId={index} />
                </FlexGrow1>
                <S.RemoveButton onClick={() => remove(index)}>
                  <IconButtonWrapper aria-label="删除属性">
                    <CloseCircleIcon aria-hidden />
                  </IconButtonWrapper>
                </S.RemoveButton>
              </FlexRow>

              <hr />
            </div>
          ))}
          <Button
            type="button"
            buttonSize="M"
            buttonType="secondary"
            onClick={handleAppend}
          >
            <PlusIcon />
            添加 SerDe
          </Button>
        </S.GroupFieldWrapper>
      )}
    </>
  );
};
export default Serdes;
