import { BaseField } from './base-field';

/**
 * The <select> dropdown RJSF draws for an `enum`. Its HTML looks like:
 *
 *   <select id="root_damageType">
 *     <option value=""></option>        ← empty = "nothing chosen yet"
 *     <option value="0">glass</option>  ← value = position, label = enum value
 *     <option value="1">body</option>
 *     <option value="2">engine</option>
 *   </select>
 *
 * The hidden values are just positions, so we always work with the visible LABEL,
 * which is exactly the word in the schema's enum.
 *
 * `extends BaseField` = a SelectField is a BaseField plus extras; it inherits
 * `this.input` (the <select>, found by its label) and the error checks.
 */
export class SelectField extends BaseField {
  /** Choose the option whose visible text is `optionLabel`, e.g. fill('glass'). */
  async fill(optionLabel: string): Promise<void> {
    await this.input.selectOption({ label: optionLabel });
  }

  /** The visible options, e.g. ['glass', 'body', 'engine'], to compare with the schema's enum. */
  async optionLabels(): Promise<string[]> {
    // Text of every <option> inside this dropdown → ['', 'glass', 'body', 'engine']
    const labels = await this.input.getByRole('option').allTextContents();
    return labels
      .map((l) => l.trim()) // map: change every item (remove surrounding spaces)
      .filter((l) => l !== ''); // filter: keep only non-empty items (drops the "nothing chosen" option)
  }
}
