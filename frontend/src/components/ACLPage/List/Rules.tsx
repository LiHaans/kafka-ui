import React, { useRef, useState } from 'react';
import { blank, Row } from 'components/ACLPage/lib/bindings';

import RuleEditor from './RuleEditor';
import { Icon } from './shared';

export function useRuleRows(initial: Row[]) {
  const dirty = useRef(false);
  const [rows, setRows] = useState(() =>
    initial.map((row, id) => ({ ...row, id }))
  );
  const nextId = useRef(rows.length);
  const allocateId = React.useCallback(() => {
    const id = nextId.current;
    nextId.current += 1;
    return id;
  }, []);
  const updateRow = React.useCallback((id: number, patch: Partial<Row>) => {
    dirty.current = true;
    setRows((old) => old.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);
  const removeRow = React.useCallback((id: number) => {
    dirty.current = true;
    setRows((old) => old.filter((r) => r.id !== id));
  }, []);
  const duplicateRow = React.useCallback(
    (id: number) => {
      dirty.current = true;
      const newId = allocateId();
      setRows((old) =>
        old.flatMap((row) =>
          row.id === id ? [row, { ...row, id: newId, host: '' }] : [row]
        )
      );
    },
    [allocateId]
  );
  const replace = (values: Row[]) => {
    dirty.current = true;
    setRows(values.map((row) => ({ ...row, id: allocateId() })));
  };
  const add = () => {
    dirty.current = true;
    const id = allocateId();
    setRows((old) => [...old, { ...blank(), id }]);
  };
  return { dirty, rows, updateRow, removeRow, duplicateRow, replace, add };
}

type Props = {
  rules: ReturnType<typeof useRuleRows>;
  clusterName: string;
  version?: string;
  cleared?: (row: Row & { id: number }) => boolean;
};

export function Rules({ rules, clusterName, version, cleared }: Props) {
  return (
    <>
      {rules.rows.map((row, i) => (
        <RuleEditor
          key={row.id}
          row={row}
          clearing={!!cleared?.(row)}
          index={i}
          version={version}
          clusterName={clusterName}
          change={rules.updateRow}
          remove={rules.removeRow}
          duplicate={rules.duplicateRow}
        />
      ))}
      <button type="button" className="btn add-resource" onClick={rules.add}>
        <Icon name="add" />
        添加资源
      </button>
    </>
  );
}
