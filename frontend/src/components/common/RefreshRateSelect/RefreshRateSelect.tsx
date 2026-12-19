import React from 'react';
import Select from 'components/common/Select/Select';
import { useLocalStorage } from 'lib/hooks/useLocalStorage';

const options = [
  { value: 0, label: '关闭' },
  { value: 2, label: '2 秒' },
  { value: 5, label: '5 秒' },
  { value: 10, label: '10 秒' },
  { value: 15, label: '15 秒' },
];

type RefreshRateSelectProps = {
  storageKey:
    | 'consumer-groups-refresh-rate'
    | 'topics-refresh-rate'
    | `consumer-group-${string}-refresh-rate`;
};

export const RefreshRateSelect = ({ storageKey }: RefreshRateSelectProps) => {
  const [rate, setRate] = useLocalStorage<number>(storageKey, 0);

  return (
    <Select
      formatSelectedOption={(option) => `刷新间隔 ${option.label}`}
      minWidth="180px"
      selectSize="M"
      onChange={setRate}
      value={rate}
      options={options}
      defaultValue={0}
    />
  );
};
