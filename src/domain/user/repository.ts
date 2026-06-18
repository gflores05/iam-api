import type { Effect, Option } from 'effect'
import type { User } from './user'
import type { UserId } from './value-objects'
import type { DatabaseError } from '@shared/error'

export interface IUserRepository {
  get(id: UserId): Effect.Effect<Option.Option<User>, DatabaseError>
  save(user: User): Effect.Effect<void, DatabaseError>
}
