import { configFields } from 'lib/interfaces/topic';

import { acl } from './acl';
import { broker } from './broker';
import { group } from './consumerGroup';
import { schema } from './schema';
import { topic } from './topic';
import { Domain, Entries } from './types';

export const dictionary: Record<Domain, Entries> = {
  topic,
  broker,
  group,
  acl,
  schema,
};
export const fields: Record<string, string> = {
  name: 'name',
  partitions: 'partitions',
  replicationFactor: 'replicationFactor',
  ...configFields,
};
