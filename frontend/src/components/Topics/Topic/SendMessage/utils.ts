import {
  Partition,
  SerdeDescription,
  TopicSerdeSuggestion,
} from 'generated-sources';
import jsf from 'json-schema-faker';
import Ajv from 'ajv';
import Ajv2019 from 'ajv/dist/2019';
import Ajv2020 from 'ajv/dist/2020';
import * as draft6MetaSchema from 'ajv/dist/refs/json-schema-draft-06.json';
import AjvDraft4 from 'ajv-draft-04';
import addFormats from 'ajv-formats';

jsf.option('fillProperties', false);
jsf.option('alwaysFakeOptionals', true);
jsf.option('failOnInvalidFormat', false);

const generateValueFromSchema = (preferred?: SerdeDescription) => {
  if (!preferred?.schema) {
    return undefined;
  }
  const parsedSchema = JSON.parse(preferred.schema);
  const value = jsf.generate(parsedSchema);
  return JSON.stringify(value);
};

export const getPreferredDescription = (serdes: SerdeDescription[]) =>
  serdes.find((s) => s.preferred);

export const getDefaultValues = (serdes: TopicSerdeSuggestion) => {
  const keySerde = getPreferredDescription(serdes.key || []);
  const valueSerde = getPreferredDescription(serdes.value || []);

  return {
    key: generateValueFromSchema(keySerde),
    content: generateValueFromSchema(valueSerde),
    headers: undefined,
    partition: undefined,
    keySerde: keySerde?.name,
    valueSerde: valueSerde?.name,
  };
};

export const getPartitionOptions = (partitions: Partition[]) =>
  partitions.map(({ partition }) => ({
    label: `分区 #${partition}`,
    value: partition,
  }));

export const getSerdeOptions = (items: SerdeDescription[]) => {
  return items.reduce<{ label: string; value: string }[]>((acc, { name }) => {
    if (name) {
      acc.push({ value: name, label: name });
    }
    return acc;
  }, []);
};

function upperFirst(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const getAjvVersionForSchemaRef = (schemaRef: string) => {
  switch (schemaRef) {
    case 'https://json-schema.org/draft/2019-09/schema':
      return new Ajv2019();
    case 'https://json-schema.org/draft/2020-12/schema':
      return new Ajv2020();
    case 'http://json-schema.org/draft-06/schema#':
      return new Ajv().addMetaSchema(draft6MetaSchema);
    case 'http://json-schema.org/draft-04/schema#':
      return new AjvDraft4();
    default:
      return new Ajv();
  }
};

export const validateBySchema = (
  value: string,
  schema: string | undefined,
  type: 'key' | 'content'
) => {
  let errors: string[] = [];

  if (!value || !schema) {
    return errors;
  }

  let parsedSchema;
  let parsedValue;

  try {
    parsedSchema = JSON.parse(schema);
  } catch {
    return [`无法解析“${type}”字段的 Schema`];
  }
  if (parsedSchema.type === 'string') {
    return [];
  }
  try {
    parsedValue = JSON.parse(value);
  } catch {
    return [`无法解析“${type}”字段值`];
  }
  try {
    const schemaRef = parsedSchema.$schema;
    const ajv = getAjvVersionForSchemaRef(schemaRef);
    addFormats(ajv);
    const validate = ajv.compile(parsedSchema);
    validate(parsedValue);
    if (validate.errors) {
      errors = validate.errors.map(
        ({ schemaPath }) =>
          `${schemaPath.replace('#', upperFirst(type))} 不符合 Schema 约束`
      );
    }
  } catch {
    return [`${upperFirst(type)} 校验失败`];
  }

  return errors;
};
