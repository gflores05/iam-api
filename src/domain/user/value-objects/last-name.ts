import { Brand } from 'effect'

export type LastName = string & Brand.Brand<'LastName'>

export const LastName = Brand.refined<LastName>(
  name => /^[a-zA-Z]{3,16}$/.test(name),
  _ => Brand.error('InvalidLastName')
)
