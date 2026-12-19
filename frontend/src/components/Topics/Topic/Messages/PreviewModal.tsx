import React, { useEffect } from 'react';
import { Button } from 'components/common/Button/Button';
import { FormError } from 'components/common/Input/Input.styled';
import Input from 'components/common/Input/Input';
import { InputLabel } from 'components/common/Input/InputLabel.styled';
import IconButtonWrapper from 'components/common/Icons/IconButtonWrapper';
import EditIcon from 'components/common/Icons/EditIcon';
import CancelIcon from 'components/common/Icons/CancelIcon';
import { JSONPath } from 'jsonpath-plus';

import * as S from './PreviewModal.styled';
import { PreviewFilter } from './Message';

export interface InfoModalProps {
  values: PreviewFilter[];
  toggleIsOpen(): void;
  setFilters: (payload: PreviewFilter[]) => void;
}

const PreviewModal: React.FC<InfoModalProps> = ({
  values,
  toggleIsOpen,
  setFilters,
}) => {
  const [field, setField] = React.useState('');
  const [path, setPath] = React.useState('');
  const [errors, setErrors] = React.useState<string[]>([]);
  const [editIndex, setEditIndex] = React.useState<number | undefined>();

  const handleOk = () => {
    const newErrors = [];

    if (field === '') {
      newErrors.push('field');
    }

    if (path.trim() === '') {
      newErrors.push('path');
    } else {
      try {
        JSONPath({ path, json: {} });
      } catch {
        newErrors.push('invalidPath');
      }
    }

    if (newErrors?.length) {
      setErrors(newErrors);
      return;
    }

    const newValues = [...values];

    if (typeof editIndex !== 'undefined') {
      newValues.splice(editIndex, 1, { field, path });
    } else {
      newValues.push({ field, path });
    }

    setFilters(newValues);
    toggleIsOpen();
  };

  const handleRemove = (filter: PreviewFilter) => {
    const newValues = values.filter(
      (item) => item.field !== filter.field && item.path !== filter.path
    );

    setFilters(newValues);
  };

  useEffect(() => {
    if (values?.length && typeof editIndex !== 'undefined') {
      setField(values[editIndex].field);
      setPath(values[editIndex].path);
    }
  }, [editIndex]);

  return (
    <S.PreviewModal>
      {values.map((item, index) => (
        <S.EditForm key="index">
          <S.Field>
            {' '}
            {item.field} : {item.path}
          </S.Field>
          <IconButtonWrapper role="button" onClick={() => setEditIndex(index)}>
            <EditIcon />
          </IconButtonWrapper>
          {'  '}
          <IconButtonWrapper role="button" onClick={() => handleRemove(item)}>
            <CancelIcon />
          </IconButtonWrapper>
        </S.EditForm>
      ))}
      <div>
        <InputLabel htmlFor="previewFormField">字段</InputLabel>
        <Input
          autoFocus
          type="text"
          id="previewFormField"
          min="1"
          value={field}
          placeholder="字段"
          onChange={({ target }) => setField(target?.value)}
        />
        <FormError>{errors.includes('field') && '请填写字段'}</FormError>
      </div>
      <div>
        <InputLabel htmlFor="previewFormJsonPath">JSON 路径</InputLabel>
        <Input
          type="text"
          id="previewFormJsonPath"
          min="1"
          value={path}
          placeholder="JSON 路径"
          onChange={({ target }) => setPath(target?.value)}
        />
        <FormError>
          {errors.includes('path') && '请输入 JSON 路径'}
          {errors.includes('invalidPath') && 'JSONPath 语法无效'}
        </FormError>
      </div>
      <S.ButtonWrapper>
        <Button
          buttonSize="M"
          buttonType="secondary"
          type="button"
          onClick={toggleIsOpen}
        >
          关闭
        </Button>
        <Button
          buttonSize="M"
          buttonType="secondary"
          type="button"
          onClick={handleOk}
        >
          保存
        </Button>
      </S.ButtonWrapper>
    </S.PreviewModal>
  );
};

export default PreviewModal;
