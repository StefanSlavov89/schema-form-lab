import { BaseField } from './base-field';

/** <input type="number">: we type the number as text, e.g. "42" or "-1". */
export class NumberField extends BaseField {
  async fill(value: string): Promise<void> {
    await this.input.fill(value);
  }
}
