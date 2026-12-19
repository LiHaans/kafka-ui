import React, { FC, MouseEvent } from 'react';
import DeleteIcon from 'components/common/Icons/DeleteIcon';
import { useConfirm } from 'lib/hooks/useConfirm';
import {
  AdvancedFilter,
  useMessageFiltersStore,
} from 'lib/hooks/useMessageFiltersStore';
import EditIcon from 'components/common/Icons/EditIcon';
import Flexbox from 'components/common/FlexBox/FlexBox';
import { useActiveFilters } from 'lib/hooks/useMessagesFiltersFields';

import * as S from './Filters.styled';

export interface Props {
  filters: Record<string, AdvancedFilter>;
  smartFilter?: AdvancedFilter;
  setSmartFilter: (filter: AdvancedFilter | null) => void;
  onEdit: (id: string) => void;
  closeSideBar: () => void;
}

const SavedFilters: FC<Props> = ({
  filters,
  closeSideBar,
  smartFilter,
  setSmartFilter,
  onEdit,
}) => {
  const {
    removeAllActiveFilters,
    removeFilterIfActive,
    findWhereFilterIsActive,
  } = useActiveFilters();
  const filtersList = React.useMemo(() => Object.values(filters), [filters]);
  const clearAll = useMessageFiltersStore((state) => state.removeAll);
  const remove = useMessageFiltersStore((state) => state.remove);
  const confirm = useConfirm();

  const activateFilter = (filter: AdvancedFilter) => {
    setSmartFilter(filter);
    closeSideBar();
  };

  const deleteFilterHandler = (id: string) => {
    const activeFilters = findWhereFilterIsActive(id);
    confirm(
      <>
        <p>确认删除 {id}？</p>
        {activeFilters.length > 0 && (
          <>
            <br />
            <p>注意，此过滤器正在以下位置使用</p>
            <ul>
              {activeFilters.map((filterAttachedTo) => (
                <li key={filterAttachedTo}>{filterAttachedTo}</li>
              ))}
            </ul>
          </>
        )}
      </>,
      () => {
        setSmartFilter(null);
        remove(id);
        removeFilterIfActive(id);
      }
    );
  };

  return (
    <>
      <Flexbox margin="10px 0 0 0" justifyContent="space-between">
        <S.SavedFilterText>已保存的过滤器</S.SavedFilterText>
        <S.SavedFilterClearAll
          onClick={() => {
            clearAll();
            removeAllActiveFilters();
          }}
          disabled={filtersList.length === 0}
        >
          全部清除
        </S.SavedFilterClearAll>
      </Flexbox>
      <S.SavedFiltersContainer>
        {filtersList.length === 0 && (
          <S.NoSavedFilter>暂无已保存的过滤器</S.NoSavedFilter>
        )}
        {filtersList.map((filter) => (
          <S.SavedFilter
            key={Symbol(filter.id).toString()}
            selected={smartFilter?.id === filter.id}
            onClick={() => activateFilter(filter)}
          >
            <S.SavedFilterName>{filter.id}</S.SavedFilterName>
            <S.FilterOptions>
              <S.FilterEdit
                aria-label="编辑"
                onClick={(event: MouseEvent) => {
                  event.stopPropagation();
                  onEdit(filter.id);
                }}
              >
                <EditIcon />
              </S.FilterEdit>
              <S.DeleteSavedFilter
                aria-label="删除"
                onClick={(event: MouseEvent) => {
                  event.stopPropagation();
                  deleteFilterHandler(filter.id);
                }}
              >
                <DeleteIcon />
              </S.DeleteSavedFilter>
            </S.FilterOptions>
          </S.SavedFilter>
        ))}
      </S.SavedFiltersContainer>
    </>
  );
};

export default SavedFilters;
