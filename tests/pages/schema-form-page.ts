import type { Locator, Page } from '@playwright/test';
import type { JsonSchemaObject } from '../engine/json-schema';
import { findProperty } from '../engine/schema-reader';
import type { BaseField } from '../fields/base-field';
import { createField } from '../fields/field-factory';

/**
 * Generic page object for ANY RJSF form: it knows nothing about vehicle claims.
 * Everything form-specific comes from the schema passed in.
 *
 * <TField extends string = string> is a "generic" type parameter: the test tells the page object
 * which field names exist, e.g. new SchemaFormPage<ClaimField>(page, schema).
 * Then field() and fill() accept only those names (autocomplete + typos caught by the compiler).
 * If no type is given, it falls back to plain `string` (any name allowed).
 */
export class SchemaFormPage<TField extends string = string> {
  readonly submitButton: Locator;
  /** Our app's own confirmation (role="status"), shown after a valid submit. */
  readonly successMessage: Locator;
  /** RJSF's error summary at the top of the form ("Errors" heading + list). */
  readonly errorSummary: Locator;

  constructor(
    readonly page: Page,
    readonly schema: JsonSchemaObject,
  ) {
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.successMessage = page.getByRole('status');
    this.errorSummary = page.getByRole('heading', { name: 'Errors' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /** Look up the field's rules in the schema and return the matching field object (text/number/select/date). */
  field(name: TField): BaseField {
    const prop = findProperty(this.schema, name);
    if (!prop) throw new Error(`Property "${name}" is not defined in the schema`);
    return createField(this.page, name, prop);
  }

  /**
   * Fill several fields, in the order given. Order matters: damageType "glass" must be filled
   * BEFORE crackLength, because selecting glass is what makes crackLength appear.
   *
   * The parameter type, read inside-out:
   *   Record<TField, string>   → an object with the field names as keys, each value a string
   *   Partial<...>             → every key is optional (fill only the fields you want)
   * Example: { damageType: 'glass', crackLength: '100' }
   */
  async fill(values: Partial<Record<TField, string>>): Promise<void> {
    // Object.entries turns { damageType: 'glass', crackLength: '100' }
    // into a list of pairs:  [['damageType', 'glass'], ['crackLength', '100']].
    // `as [TField, string][]` only corrects TypeScript's view (Object.entries always says
    // "plain string" keys); it does nothing at run time.
    // const [name, value] unpacks each pair into two variables ("destructuring").
    for (const [name, value] of Object.entries(values) as [TField, string][]) {
      // await inside the loop = one field at a time, in order.
      await this.field(name).fill(value);
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
