import type { User, UserType } from '@/domains/identity/enterprise/entities/user.entity'

export interface UserPublic {
  id: string
  email: string
  userType: UserType
}

export function toUserPublic(user: User): UserPublic {
  return { id: user.id.toString(), email: user.email.value, userType: user.userType }
}
