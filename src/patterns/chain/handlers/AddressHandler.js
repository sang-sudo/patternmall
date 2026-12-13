import { ValidationError } from '../../../domain/errors.js';
import { ValidationHandler } from '../ValidationHandler.js';

const REQUIRED = [['recipient', '받는 분'], ['phone', '연락처'], ['line1', '주소']];
const PHONE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;

/** @pattern ChainOfResponsibility @role ConcreteHandler */
export class AddressHandler extends ValidationHandler {
  async check({ address }) {
    const missing = REQUIRED.filter(([key]) => !address?.[key]?.trim()).map(([, label]) => label);
    if (missing.length) {
      throw new ValidationError('ADDRESS_REQUIRED', `배송지를 입력해 주세요: ${missing.join(', ')}`, { missing });
    }
    if (!PHONE.test(address.phone.trim())) {
      throw new ValidationError('INVALID_PHONE', '연락처 형식이 올바르지 않습니다. (예: 010-1234-5678)');
    }
  }
}
