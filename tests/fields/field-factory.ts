import type { Page } from '@playwright/test';
import type { JsonSchemaProperty } from '../engine/json-schema';
import { BaseField } from './base-field';
import { DateField } from './date-field';
import { NumberField } from './number-field';
import { SelectField } from './select-field';
import { TextField } from './text-field';

export type FieldKind = 'text' | 'number' | 'select' | 'date';

/** Decide which kind of UI control RJSF renders for a schema property. Order matters: enum wins over type. */
export function fieldKindOf(prop: JsonSchemaProperty): FieldKind {
  if (prop.enum) return 'select';
  if (prop.type === 'number' || prop.type === 'integer') return 'number';
  if (prop.type === 'string' && prop.format === 'date') return 'date';
  if (prop.type === 'string') return 'text';
  // Fail loudly: a silently skipped field is a hole in test coverage.
  throw new Error(`Unsupported schema property: ${JSON.stringify(prop)}`);
}

export function createField(page: Page, name: string, prop: JsonSchemaProperty): BaseField {
  const label = prop.title ?? name; // RJSF falls back to the property name when there is no title
  switch (fieldKindOf(prop)) {
    case 'select':
      return new SelectField(page, name, label);
    case 'number':
      return new NumberField(page, name, label);
    case 'date':
      return new DateField(page, name, label);
    case 'text':
      return new TextField(page, name, label);
  }
}
