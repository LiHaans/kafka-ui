import React from 'react';
import Input from 'components/common/Input/Input';
import Checkbox from 'components/common/Checkbox/Checkbox';
import Fileupload from 'widgets/ClusterConfigForm/common/Fileupload';
import SSLForm from 'widgets/ClusterConfigForm/common/SSLForm';
import Credentials from 'widgets/ClusterConfigForm/common/Credentials';

const AuthenticationMethods: React.FC<{ method: string }> = ({ method }) => {
  switch (method) {
    case 'SASL/JAAS':
      return (
        <>
          <Input
            type="text"
            name="auth.props.saslJaasConfig"
            label="sasl.jaas.config"
            withError
          />
          <Input
            type="text"
            name="auth.props.saslMechanism"
            label="sasl.mechanism"
            withError
          />
        </>
      );
    case 'SASL/GSSAPI':
      return (
        <>
          <Input
            label="Kerberos 服务名称"
            type="text"
            name="auth.props.saslKerberosServiceName"
            withError
          />
          <Checkbox name="auth.props.storeKey" label="存储密钥" />
          <Fileupload name="auth.props.keyTabFile" label="密钥表（可选）" />
          <Input
            type="text"
            name="auth.props.principal"
            label="主体 Principal *"
            withError
          />
        </>
      );
    case 'SASL/OAUTHBEARER':
      return (
        <Input
          label="未签名登录声明 sub *"
          type="text"
          name="auth.props.unsecuredLoginStringClaim_sub"
          withError
        />
      );
    case 'SASL/PLAIN':
    case 'SASL/SCRAM-256':
    case 'SASL/SCRAM-512':
    case 'SASL/LDAP':
      return <Credentials prefix="auth.props" />;
    case 'Delegation tokens':
      return (
        <>
          <Input
            label="令牌 ID"
            type="text"
            name="auth.props.tokenId"
            withError
          />
          <Input
            label="令牌值 *"
            type="text"
            name="auth.props.tokenValue"
            withError
          />
        </>
      );
    case 'SASL/AWS IAM':
      return (
        <>
          <Input
            label="AWS 配置名称"
            type="text"
            name="auth.props.awsProfileName"
            withError
          />
          <Input
            label="AWS 角色 ARN"
            type="text"
            name="auth.props.awsRoleArn"
            withError
          />
          <Input
            label="AWS 角色会话名称"
            type="text"
            name="auth.props.awsRoleSessionName"
            withError
          />
          <Input
            label="AWS STS 区域"
            type="text"
            name="auth.props.awsStsRegion"
            withError
          />
        </>
      );
    case 'mTLS':
      return <SSLForm prefix="auth.keystore" title="密钥库" />;
    default:
      return null;
  }
};

export default AuthenticationMethods;
