export type Entry = readonly [
  titleZh: string,
  descriptionZh: string,
  adviceZh: string,
  reference272?: string,
  inheritFrom?: string,
];
export type Entries = Record<string, Entry>;
export type Domain = 'topic' | 'broker' | 'group' | 'acl' | 'schema';
