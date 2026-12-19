import { Entries } from './types';
import { topic } from './topic';

export const broker: Entries = {
  'broker.id': [
    'Broker ID',
    '标识集群中的一台 Broker。',
    '集群内必须唯一，迁移前核对存储和身份。',
  ],
  listeners: [
    '监听地址',
    'Broker 在这些地址和端口接受连接。',
    '将内部通信和客户端流量分开，核对协议映射。',
  ],
  'advertised.listeners': [
    '公布的监听地址',
    '客户端通过元数据获取这些连接地址。',
    '确认客户端网络能解析并访问公布的主机与端口。',
  ],
  'listener.security.protocol.map': [
    '监听器协议映射',
    '把监听器名称映射到实际安全协议。',
    '与客户端协议和 Broker 间通信设置保持一致。',
  ],
  'delete.topic.enable': [
    '允许删除 Topic',
    '决定 Broker 是否执行 Topic 删除操作。',
    '仅向需要执行删除的主体授权。',
    'true',
  ],
  'log.dirs': [
    '日志目录',
    '存放分区日志、索引和检查点。',
    '使用持久化磁盘，监控可用空间和写入延迟。',
  ],
  'log.roll.hours': [
    '日志滚动周期（小时）',
    '未设置 log.roll.ms 时生效。',
    '低流量 Topic 的清理延迟也受滚动周期影响。',
    '168',
  ],
  'log.retention.check.interval.ms': [
    '日志清理检查周期（毫秒）',
    '后台按周期检查可删除的日志段。',
    '过短会增加扫描开销。',
    '300000',
  ],
  'num.network.threads': [
    '网络线程数',
    '处理网络请求和响应。',
    '结合网络线程空闲率和连接数调整。',
    '3',
  ],
  'num.io.threads': [
    '请求处理线程数',
    '处理客户端请求，包括磁盘读写。',
    '结合请求队列和磁盘繁忙度调整。',
    '8',
  ],
  'num.recovery.threads.per.data.dir': [
    '每个目录的恢复线程数',
    '启动或关闭时用于恢复和刷写分区日志。',
    '依据单盘并发能力调整。',
    '1',
  ],
  'offsets.topic.replication.factor': [
    '消费进度副本因子',
    '创建内部消费进度 Topic 时的副本数。',
    '不可超过可用 Broker 数，单节点无法提供副本冗余。',
    '3',
  ],
  'transaction.state.log.replication.factor': [
    '事务状态副本因子',
    '内部事务状态 Topic 的副本数。',
    '与可用 Broker 数和最小同步副本数一起核对。',
    '3',
  ],
  'transaction.state.log.min.isr': [
    '事务最小同步副本数',
    '事务状态写入所需的最小同步副本数。',
    '不应超过事务状态副本因子。',
    '2',
  ],
  'super.users': [
    '超级用户',
    '标准授权器下可绕过 ACL 检查的主体。',
    '限定管理身份，变更前确认管理连接可用。',
  ],
  'allow.everyone.if.no.acl.found': [
    '无匹配资源规则时的访问策略',
    '标准授权器下，资源未配置 ACL 时是否允许访问。',
    '删除资源的最后一条 ACL 前先核对该策略。',
    'false',
  ],
  'authorizer.class.name': [
    '授权器实现',
    '决定 Broker 使用哪种授权逻辑。',
    '自定义授权器的行为可能和标准 Kafka ACL 不同。',
  ],
  'num.partitions': [
    '默认分区数',
    '未指定分区数时使用。',
    '按并行度规划，新值不会修改现有 Topic。',
    '1',
  ],
  'default.replication.factor': [
    '默认副本因子',
    '创建时未指定副本数的参考值。',
    '不超过可用 Broker 数，生产环境评估三副本。',
    '1',
  ],
  'log.retention.minutes': [
    '日志保留分钟数',
    '未设置毫秒值时优先于小时值。',
    '避免同时设置多个单位，检查 Topic 覆盖。',
  ],
  'log.retention.hours': [
    '日志保留小时数',
    '未设置毫秒和分钟时使用。',
    '覆盖回放周期，同时检查磁盘容量。',
    '168',
  ],
  'auto.create.topics.enable': [
    '自动创建 Topic',
    '允许客户端触发自动建 Topic。',
    '集中管理时考虑关闭，避免拼写错误创建资源。',
    'true',
  ],
};
Object.entries({
  'min.insync.replicas': 'min.insync.replicas',
  'message.max.bytes': 'max.message.bytes',
  'log.cleanup.policy': 'cleanup.policy',
  'log.retention.ms': 'retention.ms',
  'log.retention.bytes': 'retention.bytes',
  'log.segment.bytes': 'segment.bytes',
  'compression.type': 'compression.type',
  'log.index.size.max.bytes': 'segment.index.bytes',
  'log.segment.delete.delay.ms': 'file.delete.delay.ms',
  'log.index.interval.bytes': 'index.interval.bytes',
  'log.preallocate': 'preallocate',
  'log.cleaner.min.cleanable.ratio': 'min.cleanable.dirty.ratio',
  'log.cleaner.delete.retention.ms': 'delete.retention.ms',
  'log.cleaner.min.compaction.lag.ms': 'min.compaction.lag.ms',
  'log.cleaner.max.compaction.lag.ms': 'max.compaction.lag.ms',
  'log.message.timestamp.type': 'message.timestamp.type',
  'log.message.timestamp.difference.max.ms':
    'message.timestamp.difference.max.ms',
  'log.message.downconversion.enable': 'message.downconversion.enable',
  'log.roll.ms': 'segment.ms',
  'unclean.leader.election.enable': 'unclean.leader.election.enable',
}).forEach(([key, source]) => {
  const [title, description, advice, ref] = topic[source];
  broker[key] = [
    title,
    description,
    advice,
    ['log.retention.ms', 'log.roll.ms'].includes(key) ? undefined : ref,
  ];
});
