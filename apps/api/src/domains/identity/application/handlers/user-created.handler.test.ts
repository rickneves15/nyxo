import { describe, expect, it } from 'vitest';
import { makeActiveUser } from '@/test/factories/make-user';
import { UserType } from '../../enterprise/entities/user.entity';
import type { IdentityDomainEvent } from '../../enterprise/events/identity-events';
import { Email } from '../../enterprise/value-objects/email.vo';
import { UserCreatedHandler } from './user-created.handler';

describe('UserCreatedHandler', () => {
  it('publishes a user-created event with only public identity data', async () => {
    const user = await makeActiveUser({
      email: Email.create('operator@nyxo.local'),
      userType: UserType.PLATFORM_ADMIN,
    });
    const events: IdentityDomainEvent[] = [];
    const handler = new UserCreatedHandler((event) => {
      events.push(event);
    });

    await handler.handle(user);

    expect(events).toEqual([
      expect.objectContaining({
        eventName: 'identity.user.created',
        aggregateId: user.id,
        payload: { email: 'operator@nyxo.local', userType: 'platform_admin' },
      }),
    ]);
  });
});
