import { DomainException } from './domain.exception';

export class NotFoundError extends DomainException {
  readonly code = 'NOT_FOUND';
  readonly statusCode = 404;
}