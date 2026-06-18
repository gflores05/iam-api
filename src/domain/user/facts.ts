import type { Fact } from '@shared/fact'
import type {
  UserEmail,
  UserId,
  PasswordHash,
  LastName,
  FirstName
} from './value-objects'
import type { DateTime } from 'effect'

export interface UserCreated extends Fact<UserId> {
  type: 'UserCreated'
  readonly email: UserEmail
  readonly passwordHash: PasswordHash
  readonly dateCreated: DateTime.DateTime
}

export interface UserUnverified extends Fact<UserId> {
  type: 'UserUnverified'
  readonly dateUnverified: DateTime.DateTime
}

export interface UserVerified extends Fact<UserId> {
  type: 'UserVerified'
  readonly dateVerified: DateTime.DateTime
}

export interface UserCompletedProfile extends Fact<UserId> {
  type: 'UserCompletedProfile'
  readonly firstName: FirstName
  readonly lastName: LastName
  readonly dateCompletedProfile: DateTime.DateTime
}

export interface UserResetPassword extends Fact<UserId> {
  type: 'UserResetPassword'
  readonly passwordHash: PasswordHash
  readonly dateResetPassword: DateTime.DateTime
}

export interface UserLoggedIn extends Fact<UserId> {
  type: 'UserLoggedIn'
  readonly dateLastLogin: DateTime.DateTime
}

export interface UserBlocked extends Fact<UserId> {
  type: 'UserBlocked'
  readonly dateBlocked: DateTime.DateTime
}

export type UserFacts =
  | UserCreated
  | UserVerified
  | UserCompletedProfile
  | UserResetPassword
  | UserLoggedIn
  | UserBlocked
  | UserUnverified
