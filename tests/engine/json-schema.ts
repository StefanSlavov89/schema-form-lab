/**
 * The small subset of JSON Schema this project understands.
 * We define our own minimal types (instead of the full JSONSchema7 type) so that
 * every keyword the engine supports is visible in one place.
 */
export interface JsonSchemaProperty {
  type?: string; // 'string' | 'number' | 'integer' | ...
  title?: string;
  format?: string; // e.g. 'date'
  enum?: unknown[];
  const?: unknown;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
}

export interface JsonSchemaObject {
  title?: string;
  type?: string;
  required?: string[];
  properties?: Record<string, JsonSchemaProperty>;
  if?: JsonSchemaObject;
  then?: JsonSchemaObject;
  else?: JsonSchemaObject;
}
