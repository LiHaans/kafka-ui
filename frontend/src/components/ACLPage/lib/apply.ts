import { transport } from 'lib/hooks/api/acl';
import type { KafkaAcl } from 'generated-sources';
import { getResponse } from 'lib/errorHandling';

import { key } from './bindings';
import { Plan, drift, MAX_CHANGES } from './changes';

export type Outcome = {
  acl: KafkaAcl;
  remove: boolean;
  status: '未执行' | '待核对' | '已核对' | '失败';
  reason?: string;
};

const wait = (delay: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, delay);
  });

export async function apply(
  cluster: string,
  plan: Plan,
  active: () => boolean,
  client = transport,
  pause = wait
) {
  const size = plan.add.length + plan.remove.length;
  if (!size || size > MAX_CHANGES || !active())
    throw Error(`请确认编辑权限和变更数量（每批 1 至 ${MAX_CHANGES} 条）。`);
  const read = () => client.read(cluster);
  const current = await read().catch(() => {
    throw Error('无法读取最新 ACL，请检查登录状态和连接后重新预览。');
  });
  const stale = drift(plan, current);
  if (stale.length) {
    const preview = stale
      .slice(0, 3)
      .map((a) =>
        [
          a.principal,
          a.resourceType,
          a.resourceName,
          a.namePatternType,
          a.host,
          a.permission,
          a.operation,
        ].join(' · ')
      );
    throw Error(
      `相关主体有 ${stale.length} 条规则发生变化，已停止提交。请返回列表刷新后重新预览。\n${preview.join('\n')}`
    );
  }

  // Writes must be sequential. A timeout may have reached Kafka, so never replay it.
  let stopped = '';
  async function dispatch(acls: KafkaAcl[], remove: boolean) {
    const outcomes: Outcome[] = [];
    for (let i = 0; i < acls.length; i += 1) {
      const acl = acls[i];
      if (!active()) stopped = '编辑权限或集群已变更';
      if (stopped) {
        outcomes.push({ acl, remove, status: '未执行', reason: stopped });
      } else {
        const item: Outcome = { acl, remove, status: '待核对' };
        try {
          // eslint-disable-next-line no-await-in-loop
          await client.write(cluster, acl, remove);
        } catch (error) {
          stopped = '前序请求失败，已暂停后续变更';
          // eslint-disable-next-line no-await-in-loop
          item.reason = (await getResponse(error)).message;
        }
        outcomes.push(item);
      }
    }
    return outcomes;
  }

  async function verify(
    items: Outcome[],
    attempt = 0
  ): Promise<{
    latest?: KafkaAcl[];
    outcomes: Outcome[];
  }> {
    const latest = await read().catch(() => undefined);
    const keys = new Set(latest?.map(key));
    const reached = (item: Outcome) => keys.has(key(item.acl)) !== item.remove;
    const delays = [1000, 3000];
    if (
      (!latest || items.some((i) => i.status !== '未执行' && !reached(i))) &&
      attempt < delays.length
    ) {
      await pause(delays[attempt]);
      return verify(items, attempt + 1);
    }
    const outcomes = items.map((item): Outcome => {
      if (item.status === '未执行') return item;
      if (!latest)
        return {
          ...item,
          status: '待核对',
          reason: '回查失败，请刷新后再确认',
        };
      if (reached(item))
        return { ...item, status: '已核对', reason: undefined };
      return {
        ...item,
        status: '失败',
        reason: item.reason || '回查未达到预期，请检查权限及代理请求体',
      };
    });
    return { latest, outcomes };
  }

  let additions = await dispatch(plan.add, false);
  if (additions.some((i) => i.status !== '未执行')) {
    const { latest, outcomes } = await verify(additions);
    additions = outcomes;
    if (!latest || additions.some((i) => i.status !== '已核对'))
      stopped = '尚有新增规则未确认，保留原规则';
    else if (
      drift({ ...plan, base: [...plan.base, ...plan.add] }, latest).length
    )
      stopped = '规则发生变化，已暂停删除';
  }
  const deletions = await dispatch(plan.remove, true);
  const changes = [...additions, ...deletions];
  if (deletions.some((item) => item.status !== '未执行'))
    return (await verify(changes)).outcomes;
  return changes;
}
