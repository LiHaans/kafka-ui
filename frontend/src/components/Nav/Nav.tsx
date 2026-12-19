import React, { type FC } from 'react';
import { useClusters } from 'lib/hooks/api/clusters';
import useCurrentClusterName from 'lib/hooks/useCurrentClusterName';

import * as S from './Nav.styled';
import MenuItem from './Menu/MenuItem';
import ClusterMenu from './ClusterMenu/ClusterMenu';

const Nav: FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const clusters = useClusters();
  const clusterName = useCurrentClusterName();

  return (
    <aside aria-label="侧边菜单">
      <S.List>
        <MenuItem
          onNavigate={onNavigate}
          variant="primary"
          to="/"
          title="集群概览"
        />
      </S.List>
      {clusters.isSuccess &&
        clusters.data.map((cluster) => (
          <ClusterMenu
            onNavigate={onNavigate}
            key={cluster.name}
            name={cluster.name}
            status={cluster.status}
            features={cluster.features}
            opened={clusters.data.length === 1 || cluster.name === clusterName}
          />
        ))}
    </aside>
  );
};

export default Nav;
