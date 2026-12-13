import { ValidationError } from '../../../domain/errors.js';
import { ValidationHandler } from '../ValidationHandler.js';

/** @pattern ChainOfResponsibility @role ConcreteHandler */
export class AuthHandler extends ValidationHandler {
  async check({ user }) {
    if (!user?.uid) throw new ValidationError('NOT_SIGNED_IN', '로그인이 필요합니다.');
  }
}
