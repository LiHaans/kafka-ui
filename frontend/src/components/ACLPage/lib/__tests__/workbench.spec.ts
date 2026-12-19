import {
  KafkaAcl,
  KafkaAclOperationEnum as Op,
  KafkaAclPermissionEnum as Effect,
  KafkaAclNamePatternType as Pattern,
} from 'generated-sources';
import { aclPayload } from 'lib/fixtures/acls';
import { apply } from 'components/ACLPage/lib/apply';
import {
  blank,
  expand,
  key,
  principalsFrom,
  restore,
  validHost,
  writable,
} from 'components/ACLPage/lib/bindings';
import {
  dangerous,
  diff,
  drift,
  overlaps,
} from 'components/ACLPage/lib/changes';

const read = {
  ...aclPayload[0],
  principal: 'User:alice',
  resourceName: 'orders',
};
const write = { ...read, operation: Op.WRITE };
const deny = { ...read, permission: Effect.DENY };
const base = [read, write];
const row = {
  ...blank('TOPIC', ['READ', 'WRITE']),
  names: 'orders\npayments',
  host: '10.0.0.1',
};
const active = () => true;
const immediate = async () => {};
const cluster = 'shanghai';

describe('ACL projection and scope', () => {
  it('deduplicates users without changing case, DNs or embedded colons', () => {
    expect(principalsFrom('a\r\nUser:a\nA\nOther:CN=x:y,O=z')).toEqual([
      'User:a',
      'User:A',
      'Other:CN=x:y,O=z',
    ]);
    expect(validHost('2001:db8::1')).toBe(true);
    expect(validHost('10.2.1.0/24')).toBe(false);
    expect(validHost('256.0.0.1')).toBe(false);
  });
  it('expands each resource separately and only appends missing entries', () => {
    const group = { ...blank('GROUP', ['READ']), names: 'billing', host: '*' };
    const desired = expand(['User:a', 'User:b'], [row, group, row]);
    expect(desired).toHaveLength(10);
    const plan = diff(desired.slice(0, 2), [], desired);
    expect(plan.add).toHaveLength(8);
    expect(plan.remove).toHaveLength(0);
    expect(plan.skip).toHaveLength(2);
    expect(diff(desired, [], desired).add).toHaveLength(0);
  });
  it('round trips ALL, IPv6, DENY and prefixed rows separately', () => {
    const items = [
      ...base,
      deny,
      { ...write, operation: Op.ALL },
      { ...write, host: '::1' },
      { ...read, namePatternType: Pattern.PREFIXED },
      { ...read, resourceName: '*' },
    ];
    const rows = restore(items);
    expect(rows).toHaveLength(6);
    expect(expand([read.principal], rows).map(key).sort()).toEqual(
      items.map(key).sort()
    );
    const plan = diff(items, [write], []);
    expect(plan.remove).toEqual([write]);
    expect(dangerous(diff(items, [deny], []))).toBe(true);
  });
  it('guards invalid operations and wildcard entry', () => {
    expect(() => expand(['User:a'], [{ ...row, type: 'GROUP' }])).toThrow();
    expect(() => expand(['User:a'], [{ ...row, names: '*' }])).toThrow();
    expect(() =>
      expand(['User:a'], [{ ...row, pattern: 'PREFIXED', names: '' }])
    ).toThrow();
    expect(() =>
      expand(['User:a'], [{ ...row, ops: ['READ', 'ALL'] }])
    ).toThrow();
    expect(() => expand(['User:a', 'User:*'], [row])).toThrow();
    expect(() => expand(['User:a'], [row], undefined, 3)).toThrow();
    expect(() => diff([], [], [read, deny])).toThrow();
    expect(writable({ ...read, namePatternType: Pattern.MATCH })).toBe(false);
    const user = { ...row, type: 'USER', ops: ['CREATE_TOKENS'] };
    expect(() => expand(['User:a'], [user], '2.7-IV2')).toThrow();
    expect(expand(['User:a'], [user], '3.10.0')).toHaveLength(2);
  });
  it('detects implicit privileges and shared wildcards without conflating two hosts', () => {
    expect(overlaps(read, { ...read, operation: Op.DESCRIBE })).toBe(true);
    expect(
      overlaps(read, {
        ...deny,
        principal: 'User:*',
        host: '*',
        resourceName: 'ord',
        namePatternType: Pattern.PREFIXED,
      })
    ).toBe(true);
    expect(overlaps(read, { ...deny, host: '::1' })).toBe(false);
    const plan = diff([read], [], [read, { ...write, principal: 'User:b' }]);
    expect(drift(plan, [])).toEqual([read]);
    expect(drift(plan, [read, { ...deny, principal: 'User:c' }])).toEqual([]);
  });
});

describe('ACL write protocol', () => {
  const plan = diff([read], [read], [write]);
  const client = () => ({
    read: jest
      .fn<Promise<KafkaAcl[]>, [string]>()
      .mockResolvedValueOnce([read]),
    write: jest.fn().mockResolvedValue(undefined),
  });
  it('checks the new binding before sending the exact old tuple and checks the final state', async () => {
    const api = client();
    api.read.mockResolvedValueOnce(base).mockResolvedValueOnce([write]);
    const outcomes = await apply(cluster, plan, active, api, immediate);
    expect(api.write.mock.calls).toEqual([
      [cluster, write, false],
      [cluster, read, true],
    ]);
    expect(api.read.mock.invocationCallOrder[1]).toBeLessThan(
      api.write.mock.invocationCallOrder[1]
    );
    expect(outcomes.map((o) => o.status)).toEqual(['已核对', '已核对']);
  });
  it('stops before writing on drift, including a new wildcard', async () => {
    const api = client();
    api.read
      .mockReset()
      .mockResolvedValue([read, { ...deny, principal: 'User:*' }]);
    await expect(apply(cluster, plan, active, api, immediate)).rejects.toThrow(
      'User:*'
    );
    expect(api.write).not.toHaveBeenCalled();
  });
  it('preserves the old ACL after a failed create even when the server applied the request', async () => {
    const api = client();
    api.write.mockRejectedValueOnce({ status: 403 });
    api.read.mockResolvedValue(base);
    const outcomes = await apply(cluster, plan, active, api, immediate);
    expect(api.write).toHaveBeenCalledTimes(1);
    expect(outcomes.map((o) => o.status)).toEqual(['已核对', '未执行']);
  });
  it('does not infer success from HTTP or replay a delete', async () => {
    const api = client();
    api.read.mockResolvedValue([read]);
    const pause = jest.fn().mockResolvedValue(undefined);
    const outcomes = await apply(
      cluster,
      diff([read], [read], []),
      active,
      api,
      pause
    );
    expect(outcomes[0].status).toBe('失败');
    expect(pause.mock.calls).toEqual([[1000], [3000]]);
    expect(api.write).toHaveBeenCalledTimes(1);
  });
  it('stops removal when verification cannot complete or the subject changes again', async () => {
    const api = client();
    api.read.mockRejectedValue(Error());
    expect(
      (await apply(cluster, plan, active, api, immediate)).map((o) => o.status)
    ).toEqual(['待核对', '未执行']);
    const moved = client();
    moved.read.mockResolvedValue([...base, deny]);
    expect(
      (await apply(cluster, plan, active, moved, immediate))[1].status
    ).toBe('未执行');
    expect(moved.write).toHaveBeenCalledTimes(1);
  });
  it('stops if the context disappears during the preflight', async () => {
    const api = client();
    const allowed = jest.fn().mockReturnValueOnce(true).mockReturnValue(false);
    await apply(cluster, plan, allowed, api, immediate);
    expect(api.write).not.toHaveBeenCalled();
  });
});
