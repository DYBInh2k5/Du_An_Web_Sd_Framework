import { DomainException } from './domain.exception';

export class BusinessLogicException extends DomainException {
  readonly code = 'BUSINESS_LOGIC_ERROR';
  readonly statusCode = 422;
}