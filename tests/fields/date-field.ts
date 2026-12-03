import { BaseField } from './base-field';

/** <input type="date">: Playwright's fill() expects "YYYY-MM-DD" (see playwright.dev/docs/input). */
export class DateField extends BaseField {
  async fill(isoDate: string): Promise<void> {
    await this.input.fill(isoDate);
  }
}
