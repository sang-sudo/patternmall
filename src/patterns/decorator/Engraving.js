import { OptionDecorator } from './OptionDecorator.js';

/** @pattern Decorator @role ConcreteDecorator */
export class Engraving extends OptionDecorator {
  constructor(inner, option, text = '') {
    super(inner, option);
    this.text = text.trim();
  }

  getDescription() {
    return this.text ? `${super.getDescription()}("${this.text}")` : super.getDescription();
  }
}
