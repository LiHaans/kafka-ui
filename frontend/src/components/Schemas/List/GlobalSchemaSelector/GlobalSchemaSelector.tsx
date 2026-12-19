import ParameterHelp from 'components/common/ParameterHelp/ParameterHelp';
import { schemaLabel } from 'lib/parameterHelp/schema';
import React from 'react';
import {
  Action,
  CompatibilityLevelCompatibilityEnum,
  ResourceType,
} from 'generated-sources';
import useAppParams from 'lib/hooks/useAppParams';
import { ClusterNameRoute } from 'lib/paths';
import { useConfirm } from 'lib/hooks/useConfirm';
import { ActionSelect } from 'components/common/ActionComponent';
import {
  useGetGlobalCompatibilityLayer,
  useUpdateGlobalSchemaCompatibilityLevel,
} from 'lib/hooks/api/schemas';

import * as S from './GlobalSchemaSelector.styled';

function isCompatibilityLevelCompatibilityEnum(
  value: string | number
): value is CompatibilityLevelCompatibilityEnum {
  return value in CompatibilityLevelCompatibilityEnum;
}

const GlobalSchemaSelector: React.FC = () => {
  const { clusterName } = useAppParams<ClusterNameRoute>();
  const { data: currentCompatibilityLevel, isFetching } =
    useGetGlobalCompatibilityLayer(clusterName, {
      meta: { inlineError: true },
      retry: false,
    });
  const { mutateAsync } = useUpdateGlobalSchemaCompatibilityLevel(clusterName);
  const confirm = useConfirm();

  const handleChangeCompatibilityLevel = (level: string | number) => {
    if (!isCompatibilityLevelCompatibilityEnum(level)) return;

    const nextLevel = level;
    confirm(
      <>
        确认将全局兼容级别设为 <b>{nextLevel}</b>
        ？这会影响所有未单独配置兼容级别的 Subject。
      </>,
      async () => {
        await mutateAsync({
          compatibilityLevel: { compatibility: nextLevel },
        });
      }
    );
  };

  if (!currentCompatibilityLevel)
    return (
      <div>
        全局兼容级别未知
        <ParameterHelp domain="schema" param="global" />
      </div>
    );

  return (
    <S.Wrapper>
      <div>
        全局兼容级别{' '}
        <ParameterHelp
          domain="schema"
          param={currentCompatibilityLevel.compatibility || 'global'}
          globalLevel={currentCompatibilityLevel.compatibility}
        />
      </div>
      <ActionSelect
        selectSize="M"
        defaultValue={currentCompatibilityLevel.compatibility}
        minWidth="300px"
        onChange={handleChangeCompatibilityLevel}
        disabled={isFetching}
        options={Object.keys(CompatibilityLevelCompatibilityEnum).map(
          (level) => ({ value: level, label: schemaLabel(level) })
        )}
        permission={{
          resource: ResourceType.SCHEMA,
          action: Action.MODIFY_GLOBAL_COMPATIBILITY,
        }}
      />
    </S.Wrapper>
  );
};

export default GlobalSchemaSelector;
