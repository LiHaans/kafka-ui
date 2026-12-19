import React, { useRef, useState } from 'react';
import { lines, principalsFrom } from 'components/ACLPage/lib/bindings';

import { Icon } from './shared';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  principal?: boolean;
  disabled?: boolean;
};

export default function RecordInput({
  label,
  value,
  onChange,
  principal = false,
  disabled = false,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<string>();
  const parse = principal ? principalsFrom : lines;
  const entries = parse(value);
  const placeholder = principal
    ? '输入用户名后回车，例如 alice'
    : '输入后按回车添加';
  const reset = () => {
    setDraft('');
    setEditing(undefined);
  };
  const commit = (text: string) => {
    const additions = parse(
      text
        .split(/[\r\n]+/)
        .map((s) => s.trim())
        .join('\n')
    );
    if (additions.length) {
      const next = editing
        ? entries.flatMap((item) => (item === editing ? additions : [item]))
        : [...entries, ...additions];
      onChange([...new Set(next)].join('\n'));
    }
    reset();
  };
  const edit = (item: string) => {
    setEditing(item);
    setDraft(item);
    input.current?.focus();
  };

  return (
    <div className="records" aria-disabled={disabled}>
      {entries.map((item) =>
        item === editing ? null : (
          <span key={item} className="record">
            {disabled ? (
              item
            ) : (
              <>
                <button
                  type="button"
                  aria-label={`编辑 ${item}`}
                  onClick={() => edit(item)}
                >
                  {item}
                  <Icon name="edit" size={12} />
                </button>
                <button
                  type="button"
                  aria-label={`移除 ${item}`}
                  onClick={() => {
                    onChange(entries.filter((v) => v !== item).join('\n'));
                    input.current?.focus();
                  }}
                >
                  <Icon name="close" size={14} />
                </button>
              </>
            )}
          </span>
        )
      )}
      {!disabled && (
        <input
          type="text"
          ref={input}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
          placeholder={entries.length ? '继续输入' : placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(draft)}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text/plain');
            if (!/[\r\n]/.test(text)) return;
            e.preventDefault();
            const { selectionStart, selectionEnd } = e.currentTarget;
            commit(
              draft.slice(0, selectionStart ?? 0) +
                text +
                draft.slice(selectionEnd ?? draft.length)
            );
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              commit(draft);
            } else if (e.key === 'Escape') {
              reset();
            } else if (
              e.key === 'Backspace' &&
              !draft &&
              !editing &&
              entries.length
            ) {
              e.preventDefault();
              edit(entries[entries.length - 1]);
            }
          }}
        />
      )}
    </div>
  );
}
