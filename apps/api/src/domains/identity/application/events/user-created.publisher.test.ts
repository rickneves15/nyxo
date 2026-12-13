import { describe, expect, it } from 'vitest'
import { UserType } from '@/domains/identity/enterprise/entities/user.entity'
import type { IdentityDomainEvent } from '@/domains/identity/enterprise/events/identity-events'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { makeActiveUser } from '@/test/factories/make-user'
import { UserCreatedPublisher } from './user-created.publisher'

describe('UserCreatedPublisher', () => {
  it('publishes a user-created event with only public identity data', async () => {
    const user = await makeActiveUser({
      email: Email.create('operator@nyxo.local'),
      userType: UserType.PLATFORM_ADMIN,
    })
    const events: IdentityDomainEvent[] = []
    const publisher = new UserCreatedPublisher((event) => {
      events.push(event)
    })

    await publisher.publish(user)

    expect(events).toEqual([
      expect.objectContaining({
        eventName: 'identity.user.created',
        aggregateId: user.id,
        payload: { email: 'operator@nyxo.local', userType: 'platform_admin' },
      }),
    ])
  })
})
