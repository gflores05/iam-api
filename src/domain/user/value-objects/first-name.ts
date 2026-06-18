import { Brand } from 'effect'

export type FirstName = string & Brand.Brand<'FirstName'>

export const FirstName = Brand.refined<FirstName>(
  name => /^[a-zA-Z]{3,16}$/.test(name),
  _ => Brand.error('InvalidFirstName')
)
