import { Data } from 'effect'
import type { UserId } from './value-objects'

export class UserNotExistError extends Data.TaggedError('UserNotExistError')<{
  userId: UserId
}> {}

export class UserNotPendingError extends Data.TaggedError(
  'UserNotPendingError'
)<{ userId: UserId }> {}

export class UserNotUnverifiedError extends Data.TaggedError(
  'UserNotUnverifiedError'
)<{ userId: UserId }> {}

export class UserBlockedError extends Data.TaggedError('UserBlockedError')<{
  userId: UserId
}> {}

export class UserNotVerifiedError extends Data.TaggedError(
  'UserNotVerifiedError'
)<{ userId: UserId }> {}

export class UserAlreadyBlockError extends Data.TaggedError(
  'UserAlreadyBlockError'
)<{ userId: UserId }> {}

export type UserError =
  | UserNotExistError
  | UserNotPendingError
  | UserNotUnverifiedError
  | UserBlockedError
  | UserNotVerifiedError
  | UserAlreadyBlockError
