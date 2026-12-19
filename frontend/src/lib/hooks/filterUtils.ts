import { PollingMode } from 'generated-sources';

export const ModeOptions = [
  { value: PollingMode.LATEST, label: '最新消息' },
  { value: PollingMode.EARLIEST, label: '最早消息' },
  { value: PollingMode.TAILING, label: '实时消息' },
  { value: PollingMode.FROM_OFFSET, label: '从指定 Offset' },
  { value: PollingMode.TO_OFFSET, label: '到指定 Offset' },
  { value: PollingMode.FROM_TIMESTAMP, label: '从指定时间' },
  { value: PollingMode.TO_TIMESTAMP, label: '到指定时间' },
];

export function convertStrToPollingMode(
  value: string | number
): PollingMode | undefined {
  return PollingMode[value.toString() as keyof typeof PollingMode];
}
