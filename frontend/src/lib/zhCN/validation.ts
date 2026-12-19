import { setLocale } from 'yup';
import { registerLocale } from 'react-datepicker';
import { zhCN } from 'date-fns/locale/zh-CN';

registerLocale('zh-CN', zhCN);
setLocale({
  mixed: {
    default: '输入无效',
    required: '此项必填',
    defined: '请填写此项',
    notNull: '此项不能为空',
    oneOf: '请选择有效选项',
    notOneOf: '此值不可用',
    notType: '输入格式错误',
  },
  string: {
    min: ({ min }) => `至少输入 ${min} 个字符`,
    max: ({ max }) => `最多输入 ${max} 个字符`,
    matches: '格式不正确',
    url: '请输入有效的 URL',
    email: '邮箱格式不正确',
  },
  number: {
    min: ({ min }) => `不能小于 ${min}`,
    max: ({ max }) => `不能大于 ${max}`,
    positive: '请输入正数',
    integer: '请输入整数',
  },
  array: { min: '选择项过少', max: '选择项过多' },
});
