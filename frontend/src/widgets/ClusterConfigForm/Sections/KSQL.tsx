import React, { useState } from 'react';
import Input from 'components/common/Input/Input';
import { useFormContext } from 'react-hook-form';
import SectionHeader from 'widgets/ClusterConfigForm/common/SectionHeader';
import SSLForm from 'widgets/ClusterConfigForm/common/SSLForm';
import Credentials from 'widgets/ClusterConfigForm/common/Credentials';

const KSQL = () => {
  const { setValue, watch } = useFormContext();
  const ksql = watch('ksql');
  const [configOpen, setConfigOpen] = useState(false);
  const toggleConfig = () => {
    setConfigOpen((prevConfigOpen) => !prevConfigOpen);
    setValue(
      'ksql',
      ksql ? { isActive: false } : { isActive: false, url: '', isAuth: false },
      {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      }
    );
  };
  return (
    <>
      <SectionHeader
        title="KSQL DB"
        adding={!configOpen}
        addButtonText="配置 KSQL DB"
        onClick={toggleConfig}
      />
      {configOpen && (
        <>
          <Input
            label="URL *"
            name="ksql.url"
            type="text"
            placeholder="http://localhost:8088"
            withError
          />
          <Credentials prefix="ksql" title="KSQL DB 是否启用认证？" />
          <SSLForm prefix="ksql.keystore" title="KSQL DB 密钥库" />
        </>
      )}
    </>
  );
};
export default KSQL;
