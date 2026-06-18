import { Brand } from 'effect'

export type UserEmail = string & Brand.Brand<'UserEmail'>

export const UserEmail = Brand.refined<UserEmail>(
  email => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email),
  _ => Brand.error('InvalidEmail')
)
