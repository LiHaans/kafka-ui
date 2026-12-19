import { Topic, TopicConfig } from 'generated-sources';

export type TopicName = Topic['name'];

export interface TopicConfigParams {
  [paramName: string]: TopicConfig;
}

export interface TopicConfigByName {
  byName: TopicConfigParams;
}

export type TopicFormDataRaw = Partial<TopicFormData>;

export interface TopicFormData {
  name: string;
  partitions: number;
  replicationFactor: number;
  minInSyncReplicas: number | string;
  cleanupPolicy: string;
  retentionMs: number | string;
  retentionBytes?: number | string;
  maxMessageBytes: number | string;
  customParams: {
    name: string;
    value: string;
  }[];
}

export const configFields = {
  cleanupPolicy: 'cleanup.policy',
  minInSyncReplicas: 'min.insync.replicas',
  retentionMs: 'retention.ms',
  retentionBytes: 'retention.bytes',
  maxMessageBytes: 'max.message.bytes',
};
