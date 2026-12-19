import React, { type FC } from 'react';
import { NavLink } from 'react-router-dom';

import * as S from './styled';

export interface MenuItemProps {
  to: string;
  onNavigate?: () => void;
  title: string;
  variant?: 'primary' | 'secondary';
  isActive?: boolean;
}

const MenuItem: FC<MenuItemProps> = ({
  title,
  onNavigate,
  to,
  isActive,
  variant = 'secondary',
}) => (
  <NavLink
    to={to}
    title={title}
    onClick={(e) => {
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.altKey &&
        e.button === 0
      )
        onNavigate?.();
    }}
  >
    <S.MenuItem $isActive={isActive} $variant={variant}>
      {title}
    </S.MenuItem>
  </NavLink>
);

export default MenuItem;
