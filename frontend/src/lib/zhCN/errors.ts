const messages: Record<number, string> = {
  400: '请求参数有误',
  401: '登录已失效，请重新登录',
  403: '没有执行此操作的权限',
  404: '未找到资源',
  409: '资源状态冲突，请刷新后重试',
  429: '请求过于频繁，请稍后重试',
  4001: '请求字段格式错误',
  4002: '参数校验失败，请检查输入',
  4003: '集群处于只读模式',
  4004: '连接器状态冲突',
  4006: '无法处理此请求',
  4007: '集群不存在',
  4008: 'Topic 不存在',
  4009: 'Schema 不存在',
  4012: '目录不存在',
  4013: 'Topic 或分区不存在',
  4014: '请求无效',
  4015: '重建 Topic 超时，请刷新核对',
  4016: '当前资源状态不允许此操作',
  4017: 'Schema 未删除',
  4018: 'Topic 分析失败',
  4019: '文件上传失败',
  4020: 'CEL 表达式有误',
  4021: '重置连接器 Offset 失败',
  5001: 'KSQL 请求失败',
  5002: '获取 OAuth 令牌失败',
};
export function errorMessage(code?: number, status?: number, id?: string) {
  const text =
    messages[code ?? 0] ?? messages[status ?? 0] ?? '操作失败，请稍后重试';
  return id && /^[\w:.-]{1,128}$/.test(id) ? `${text}（请求编号 ${id}）` : text;
}
export function phaseZh(name: string) {
  if (name === 'Consumer created') return '已创建消费者';
  if (name === 'Polling') return '正在轮询';
  const parts = /^Polling partitions: (\[[\d, ]*\])$/.exec(name);
  return parts ? `正在轮询分区 ${parts[1]}` : '正在读取消息';
}
