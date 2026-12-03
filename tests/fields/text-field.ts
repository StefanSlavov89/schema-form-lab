import { BaseField } from './base-field';

export class TextField extends BaseField {
  async fill(value: string): Promise<void> {
    await this.input.fill(value);
  }
}
