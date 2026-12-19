import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { AUTH_OPTIONS, SECURITY_PROTOCOL_OPTIONS } from 'lib/constants';
import ControlledSelect from 'components/common/Select/ControlledSelect';
import SectionHeader from 'widgets/ClusterConfigForm/common/SectionHeader';

import AuthenticationMethods from './AuthenticationMethods';

const Authentication: React.FC = () => {
  const { watch, setValue } = useFormContext();
  const hasAuth = !!watch('auth');
  const authMethod = watch('auth.method');
  const [configOpen, setConfigOpen] = useState(false);
  const hasSecurityProtocolField =
    authMethod && !['Delegation tokens', 'mTLS'].includes(authMethod);

  const toggle = () => {
    setConfigOpen((prevConfigOpen) => !prevConfigOpen);
    setValue('auth', hasAuth ? { isActive: false } : { isActive: true }, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  return (
    <>
      <SectionHeader
        title="身份验证"
        adding={!configOpen}
        addButtonText="配置身份验证"
        onClick={toggle}
      />
      {configOpen && (
        <>
          <ControlledSelect
            name="auth.method"
            label="认证方式"
            placeholder="选择认证方式"
            options={AUTH_OPTIONS}
          />
          {hasSecurityProtocolField && (
            <ControlledSelect
              name="auth.securityProtocol"
              label="安全协议"
              placeholder="选择安全协议"
              options={SECURITY_PROTOCOL_OPTIONS}
            />
          )}
          <AuthenticationMethods method={authMethod} />
        </>
      )}
    </>
  );
};

export default Authentication;
