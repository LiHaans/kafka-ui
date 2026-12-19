import React, { ElementType, useState } from 'react';
import ServiceImage from 'components/common/Icons/ServiceImage';

import * as S from './AuthCard.styled';

interface Props {
  serviceName: string;
  authPath: string | undefined;
  Icon?: ElementType;
}

function AuthCard({ serviceName, authPath, Icon = ServiceImage }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <S.AuthCardStyled>
      <S.ServiceData>
        <Icon />
        <S.ServiceDataTextContainer>
          <S.ServiceNameStyled>{serviceName}</S.ServiceNameStyled>
          <S.ServiceTextStyled>请使用组织分配的账号</S.ServiceTextStyled>
        </S.ServiceDataTextContainer>
      </S.ServiceData>
      <S.ServiceButton
        buttonSize="L"
        buttonType="primary"
        onClick={() => {
          setIsLoading(true);
          window.location.replace(`${window.basePath}${authPath}`);
        }}
        inProgress={isLoading}
      >
        {!isLoading && `登录方式 ${serviceName}`}
      </S.ServiceButton>
    </S.AuthCardStyled>
  );
}

export default AuthCard;
