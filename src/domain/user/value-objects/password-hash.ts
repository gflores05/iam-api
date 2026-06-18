import { Brand } from 'effect'

export type PasswordHash = string & Brand.Brand<'PasswordHash'>

export const PasswordHash = Brand.refined<PasswordHash>(
  name => Boolean(name) && name.trim().length > 0,
  _ => Brand.error('InvalidPasswordHash')
)
