import type { JsonSchemaProperty } from './json-schema';
import { fieldKindOf } from '../fields/field-factory';

/**
 * Format a Date as YYYY-MM-DD in LOCAL time (the format <input type="date"> expects).
 * We don't use toISOString(): it converts to UTC, so near midnight it can return
 * yesterday's or tomorrow's date depending on your timezone.
 */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A value that satisfies every constraint of the property, as the string you'd type/select in the UI. */
export function validValueFor(prop: JsonSchemaProperty): string {
  switch (fieldKindOf(prop)) {
    case 'select':
      return String(prop.enum![0]);
    case 'number': {
      const min = prop.minimum ?? 0;
      const max = prop.maximum ?? min + 100;
      return String(Math.floor((min + max) / 2)); // middle of the range: far from both edges
    }
    case 'date':
      return toIsoDate(new Date()); // "today", computed at run time, never hardcoded
    case 'text': {
      let text = 'Valid text value';
      if (prop.minLength && text.length < prop.minLength) text = text.padEnd(prop.minLength, 'x');
      if (prop.maxLength && text.length > prop.maxLength) text = text.slice(0, prop.maxLength);
      return text;
    }
  }
}
