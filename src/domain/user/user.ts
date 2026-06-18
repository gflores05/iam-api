import { AggregateRoot } from '@shared/aggregate-root'
import { UserStatus } from './user-status'
import type {
  FirstName,
  LastName,
  PasswordHash,
  UserEmail,
  UserId
} from './value-objects'
import { Effect, Option, type DateTime } from 'effect'
import type { UserFacts } from './facts'
import { Fact } from '@shared/fact'
import {
  UserAlreadyBlockError,
  UserNotPendingError,
  UserNotUnverifiedError,
  UserNotVerifiedError,
  type UserError
} from './error'

type CreateUserParams = {
  id: UserId
  email: UserEmail
  passwordHash: PasswordHash
  dateCreated: DateTime.DateTime
}

type ReconstituteUserParams = {
  userId: UserId
  email: UserEmail
  passwordHash: PasswordHash
  firstName: Option.Option<FirstName>
  lastName: Option.Option<LastName>
  dateLastLogin: Option.Option<DateTime.DateTime>
  dateVerified: Option.Option<DateTime.DateTime>
  status: UserStatus
  version: number
  dateCreated: DateTime.DateTime
  dateModified: DateTime.DateTime
}

export class User extends AggregateRoot<UserId, UserFacts> {
  private constructor(
    id: UserId,
    version: number,
    dateCreated: DateTime.DateTime,
    dateModified: DateTime.DateTime,
    private _email: UserEmail,
    private _passwordHash: PasswordHash,
    private _firstName: Option.Option<FirstName>,
    private _lastName: Option.Option<LastName>,
    private _dateVerified: Option.Option<DateTime.DateTime>,
    private _dateLastLogin: Option.Option<DateTime.DateTime>,
    private _status: UserStatus
  ) {
    super(id, version, dateCreated, dateModified)
  }

  static create(params: CreateUserParams) {
    const user = new User(
      params.id,
      0,
      params.dateCreated,
      params.dateCreated,
      params.email,
      params.passwordHash,
      Option.none(),
      Option.none(),
      Option.none(),
      Option.none(),
      UserStatus.Unknown
    )
    user.intializeUser(params.email, params.passwordHash, params.dateCreated)

    return user
  }

  static reconstitute(params: ReconstituteUserParams) {
    return new User(
      params.userId,
      params.version,
      params.dateCreated,
      params.dateModified,
      params.email,
      params.passwordHash,
      params.firstName,
      params.lastName,
      params.dateLastLogin,
      params.dateVerified,
      params.status
    )
  }

  intializeUser(
    email: UserEmail,
    passwordHash: PasswordHash,
    dateCreated: DateTime.DateTime
  ) {
    this.record({
      ...Fact.defaults(this.id),
      type: 'UserCreated',
      email,
      passwordHash,
      dateCreated
    })
  }

  setUnverfied(
    dateUnverified: DateTime.DateTime
  ): Effect.Effect<void, UserError> {
    return Effect.gen(this, function* (this) {
      if (this.status !== UserStatus.Pending) {
        return yield* new UserNotPendingError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserUnverified',
        dateUnverified
      })
    })
  }

  verifyUser(dateVerified: DateTime.DateTime): Effect.Effect<void, UserError> {
    return Effect.gen(this, function* (this) {
      if (this.status !== UserStatus.Unverified) {
        return yield* new UserNotUnverifiedError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserVerified',
        dateVerified
      })
    })
  }

  completeProfile(
    firstName: FirstName,
    lastName: LastName,
    dateCompletedProfile: DateTime.DateTime
  ) {
    return Effect.gen(this, function* (this) {
      if (this.status !== UserStatus.Verified) {
        return yield* new UserNotVerifiedError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserCompletedProfile',
        firstName,
        lastName,
        dateCompletedProfile
      })
    })
  }

  resetPassword(
    passwordHash: PasswordHash,
    dateResetPassword: DateTime.DateTime
  ) {
    return Effect.gen(this, function* (this) {
      if (this.status !== UserStatus.Verified) {
        return yield* new UserNotVerifiedError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserResetPassword',
        passwordHash,
        dateResetPassword
      })
    })
  }

  updateLastLogin(
    dateLastLogin: DateTime.DateTime
  ): Effect.Effect<void, UserError> {
    return Effect.gen(this, function* (this) {
      if (this.status !== UserStatus.Verified) {
        return yield* new UserNotVerifiedError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserLoggedIn',
        dateLastLogin
      })
    })
  }

  block(dateBlocked: DateTime.DateTime): Effect.Effect<void, UserError> {
    return Effect.gen(this, function* (this) {
      if (this.status === UserStatus.Blocked) {
        return yield* new UserAlreadyBlockError({ userId: this.id })
      }

      this.record({
        ...Fact.defaults(this.id),
        type: 'UserBlocked',
        dateBlocked
      })
    })
  }

  get email() {
    return this._email
  }

  get passwordHash() {
    return this._passwordHash
  }

  get firstName() {
    return this._firstName
  }

  get lastName() {
    return this._lastName
  }

  get dateLastLogin() {
    return this._dateLastLogin
  }

  get dateVerified() {
    return this._dateVerified
  }

  get status() {
    return this._status
  }

  protected apply(fact: UserFacts) {
    switch (fact.type) {
      case 'UserCreated':
        this._email = fact.email
        this._passwordHash = fact.passwordHash
        this._dateCreated = fact.dateCreated
        this._dateModified = fact.dateCreated
        this._status = UserStatus.Pending
        break
      case 'UserUnverified':
        this._status = UserStatus.Unverified
        this._dateModified = fact.dateUnverified
        break
      case 'UserVerified':
        this._status = UserStatus.Verified
        this._dateVerified = Option.some(fact.dateVerified)
        break
      case 'UserCompletedProfile':
        this._dateModified = fact.dateCompletedProfile
        this._firstName = Option.some(fact.firstName)
        this._lastName = Option.some(fact.lastName)
        break
      case 'UserLoggedIn':
        this._dateLastLogin = Option.some(fact.dateLastLogin)
        break
      case 'UserResetPassword':
        this._dateModified = fact.dateResetPassword
        this._passwordHash = fact.passwordHash
        break
      case 'UserBlocked':
        this._status = UserStatus.Blocked
        this._dateModified = fact.dateBlocked
        break
    }
  }
}
