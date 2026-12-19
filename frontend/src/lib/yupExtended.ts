import { configFields } from 'lib/interfaces/topic';
import * as yup from 'yup';

import { TOPIC_NAME_VALIDATION_PATTERN } from './constants';

declare module 'yup' {
  interface StringSchema<
    TType extends yup.Maybe<string> = string | undefined,
    TContext = yup.AnyObject,
    TDefault = undefined,
    TFlags extends yup.Flags = '',
  > extends yup.Schema<TType, TContext, TDefault, TFlags> {
    isJsonObject(message?: string): StringSchema<TType, TContext>;
  }
}

export const isValidJsonObject = (value?: string) => {
  try {
    if (!value) return false;

    const trimmedValue = value.trim();
    if (
      trimmedValue.indexOf('{') === 0 &&
      trimmedValue.lastIndexOf('}') === trimmedValue.length - 1
    ) {
      JSON.parse(trimmedValue);
      return true;
    }
  } catch {
    // do nothing
  }
  return false;
};

function isJsonObject(this: yup.StringSchema, message?: string) {
  return this.test(
    'isJsonObject',
    message || '请输入有效的 JSON 对象',
    isValidJsonObject
  );
}
/**
 * due to yup rerunning all the object validiation during any render,
 * it makes sense to cache the async results
 * */
export function cacheTest(
  asyncValidate: (val?: string, ctx?: yup.AnyObject) => Promise<boolean>
) {
  let valid = false;
  let closureValue = '';

  return async (value?: string, ctx?: yup.AnyObject) => {
    if (value !== closureValue) {
      const response = await asyncValidate(value, ctx);
      closureValue = value || '';
      valid = response;
      return response;
    }
    return valid;
  };
}

yup.addMethod<yup.StringSchema>(yup.string, 'isJsonObject', isJsonObject);

export const topicFormValidationSchema = yup.object().shape({
  name: yup
    .string()
    .max(249)
    .required('请填写 Topic 名称')
    .notOneOf(['.', '..'], '不能仅使用一个或两个句点')
    .matches(
      TOPIC_NAME_VALIDATION_PATTERN,
      '仅允许字母、数字、下划线、横线及句点'
    ),
  partitions: yup
    .number()
    .integer()
    .min(1, '分区数必须大于或等于 1')
    .max(2147483647)
    .required()
    .typeError('请输入有效的分区数'),
  replicationFactor: yup.string(),
  minInSyncReplicas: yup.string(),
  cleanupPolicy: yup.string().required(),
  retentionMs: yup.string(),
  retentionBytes: yup.string(),
  maxMessageBytes: yup.string(),
  customParams: yup.array().of(
    yup
      .object()
      .shape({
        name: yup
          .string()
          .trim()
          .required('请选择自定义参数')
          .test(
            'dedicated',
            '请使用上方专用字段设置此参数',
            function check(name) {
              return (
                !Object.values(configFields).includes(name) ||
                (name === 'retention.bytes' && !this.options.context?.isEditing)
              );
            }
          ),
        value: yup.string().required('请填写参数值'),
      })
      .test(
        'is_unique',
        '自定义参数不能重复',
        (
          value,
          context: yup.TestContext<yup.AnyObject> & {
            options: yup.ValidateOptions<yup.AnyObject> & { path?: string };
          }
        ) => {
          const hasDuplicate =
            context?.parent.filter(
              (option: { name: string }) => option.name === value.name
            ).length > 1;

          if (hasDuplicate && 'path' in context.options) {
            return context.createError({
              message: '自定义参数不能重复',
              path: `${context.options.path}.name`,
            });
          }

          return true;
        }
      )
  ),
});

export default yup;
