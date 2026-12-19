import { useAppInfo } from 'lib/hooks/api/appConfig';
import React from 'react';
import { ApplicationInfoEnabledFeaturesEnum } from 'generated-sources';
import { Navigate } from 'react-router-dom';

interface GlobalSettingsContextProps {
  hasDynamicConfig: boolean;
}

export const GlobalSettingsContext =
  React.createContext<GlobalSettingsContextProps>({
    hasDynamicConfig: false,
  });

export const GlobalSettingsProvider: React.FC<
  React.PropsWithChildren<unknown>
> = ({ children }) => {
  const info = useAppInfo();
  const features = info.data?.response?.enabledFeatures;
  const value = React.useMemo(
    () => ({
      hasDynamicConfig: !!features?.includes(
        ApplicationInfoEnabledFeaturesEnum.DYNAMIC_CONFIG
      ),
    }),
    [features]
  );
  if (info.data?.redirect) return <Navigate to="/login" replace />;

  return (
    <GlobalSettingsContext.Provider value={value}>
      {children}
    </GlobalSettingsContext.Provider>
  );
};
