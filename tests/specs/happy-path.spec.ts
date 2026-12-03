import { test, expect } from '@playwright/test';
import { findProperty } from '../engine/schema-reader';
import { validValueFor } from '../engine/valid-data';
import { SchemaFormPage } from '../pages/schema-form-page';
import { vehicleDamageClaimSchema as schema, type ClaimField } from '../schemas';

/**
 * Valid value for a named field, built from its rules in the schema. Reads only the JSON, not the page.
 * Runs inside-out: findProperty finds the field's rules (e.g. { type: 'string', minLength: 10 }),
 * then validValueFor builds a value that passes them (e.g. 'Valid text value').
 * The ! tells TypeScript "this field exists"; a wrong name would still crash at run time.
 */
const valid = (name: string) => validValueFor(findProperty(schema, name)!);

test.describe('happy path: a fully valid claim is accepted', () => {
  let form: SchemaFormPage<ClaimField>;

  test.beforeEach(async ({ page }) => {
    form = new SchemaFormPage<ClaimField>(page, schema)
    await form.goto();
  });

  test('non-glass damage (no crack length needed)', async () => {
    await form.fill({
      damageType: 'body',
      description: valid('description'),
      incidentDate: valid('incidentDate'),
    });
    await form.submit();

    await expect(form.successMessage).toBeVisible();
    await expect(form.errorSummary).toBeHidden();
    // RJSF maps the selected option (value "1") back to the real enum value:
    await expect(form.successMessage).toContainText('"damageType":"body"');
  });

  test('glass damage with a valid crack length', async () => {
    await form.fill({
      damageType: 'glass', // must come first: it makes the crackLength field appear
      crackLength: valid('crackLength'),
      description: valid('description'),
      incidentDate: valid('incidentDate'),
    });
    await form.submit();

    await expect(form.successMessage).toBeVisible();
    await expect(form.errorSummary).toBeHidden();
    // Proves fill() worked on <input type="number"> and RJSF stored a NUMBER, not a string:
    await expect(form.successMessage).toContainText(`"crackLength":${valid('crackLength')}`);
  });

  test('engine damage with valid description and incident date', async () => {
    await form.fill({
      damageType: 'engine',
      description: valid('description'),
      incidentDate: valid('incidentDate')
    })
    await form.submit();

    await expect(form.successMessage).toBeVisible();
    await expect(form.errorSummary).toBeHidden();
    await expect(form.successMessage).toContainText('"damageType":"engine"');
  })
});
