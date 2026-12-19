import React from 'react';
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  safePolygon,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import QuestionIcon from 'components/common/Icons/QuestionIcon';
import { MessageTooltip } from 'components/common/Tooltip/Tooltip.styled';
import { HelpProps, resolve } from 'lib/parameterHelp/resolve';

const ParameterHelp = (props: HelpProps) => {
  const { param } = props;
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const { refs, context, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    whileElementsMounted: autoUpdate,
    placement: 'top',
    middleware: [offset(7), flip(), shift({ padding: 12 })],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, {
      delay: { open: 200 },
      handleClose: safePolygon(),
      mouseOnly: true,
    }),
    useFocus(context),
    useClick(context, { ignoreMouse: true }),
    useDismiss(context),
    useRole(context, { role: 'tooltip' }),
  ]);
  return (
    <>
      <button
        type="button"
        ref={refs.setReference}
        {...getReferenceProps({
          onClick: (e: React.MouseEvent) => e.stopPropagation(),
          onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
        })}
        aria-describedby={open ? id : undefined}
        aria-label={`查看 ${param} 的说明`}
        style={{
          padding: 2,
          border: 0,
          background: 'transparent',
          cursor: 'help',
          verticalAlign: 'middle',
          display: 'inline-flex',
          marginLeft: 3,
        }}
      >
        <QuestionIcon />
      </button>
      {open && (
        <FloatingPortal>
          <MessageTooltip
            ref={refs.setFloating}
            {...getFloatingProps()}
            id={id}
            role="tooltip"
            style={{
              ...floatingStyles,
              zIndex: 9999,
              maxWidth: 'min(360px, 100vw - 24px)',
              width: 'max-content',
              maxHeight: '85vh',
              overflow: 'auto',
              overflowWrap: 'anywhere',
              fontSize: 13,
              lineHeight: 1.65,
              padding: '12px 16px',
              boxShadow: '0 4px 20px #0003',
            }}
          >
            {resolve(props)}
          </MessageTooltip>
        </FloatingPortal>
      )}
    </>
  );
};
export default ParameterHelp;
