import type { JsonSchemaObject, JsonSchemaProperty } from './json-schema';

/**
 * Find a property definition by name, wherever it is declared:
 * in the top-level `properties`, or inside a conditional `then` / `else` branch.
 * (Step 4 grows this file into a full reader.)
 */
export function findProperty(schema: JsonSchemaObject, name: string): JsonSchemaProperty | undefined {
  return (
    schema.properties?.[name] ??
    schema.then?.properties?.[name] ??
    schema.else?.properties?.[name]
  );
}
