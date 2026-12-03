import { expect, type Locator, type Page } from '@playwright/test';

/** Make text safe to put inside a regex: "Crack length (mm)" → "Crack length \(mm\)". */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Shared behaviour of every field, whatever its type.
 *
 * - The input is found by its <label>. Required fields render their label as "Title*",
 *   so we match the exact title with an optional trailing "*".
 * - RJSF links the inline error list to the input via aria-describedby, so the error text
 *   becomes the input's *accessible description*. We assert on that instead of CSS classes.
 */
export abstract class BaseField {
  readonly input: Locator;

  constructor(
    protected readonly page: Page,
    readonly name: string,
    readonly label: string,
  ) {
    // Regex for the label text:  ^           start of the text
    //                            Title       the exact title (escaped, so "(mm)" is literal text)
    //                            \s*\*?      optional spaces + optional "*" (required fields)
    //                            $           end of the text
    // So "Description" matches "Description" and "Description*", but not "Damage description".
    this.input = page.getByLabel(new RegExp(`^${escapeRegExp(label)}\\s*\\*?$`));
  }

  /** Put a value into the field the way a user would. */
  abstract fill(value: string): Promise<void>;

  async clear(): Promise<void> {
    await this.input.clear();
  }

  async expectError(message: string): Promise<void> {
    await expect(this.input).toHaveAccessibleDescription(new RegExp(escapeRegExp(message)));
  }

  async expectNoError(): Promise<void> {
    await expect(this.input).toHaveAccessibleDescription('');
  }
}
