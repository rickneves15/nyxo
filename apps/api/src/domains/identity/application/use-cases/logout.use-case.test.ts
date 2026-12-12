import { describe, expect, it } from 'vitest';
import { makeSession } from '@/test/factories/make-session';
import { InMemoryIdentitySessionRepository } from '@/test/repositories/in-memory-identity-session-repository';
import { right } from '../../../../core/either';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import type { IdentityDomainEvent } from '../../enterprise/events/identity-events';
import { SessionRevokedPublisher } from '../events/session-revoked.publisher';
import { LogoutUseCase } from './logout.use-case';

describe('LogoutUseCase', () => {
  it('revokes only the authenticated session and announces the revocation once', async () => {
    const sessions = new InMemoryIdentitySessionRepository();
    const events: IdentityDomainEvent[] = [];
    const logout = new LogoutUseCase(
      sessions,
      new SessionRevokedPublisher((event) => {
        events.push(event);
      })
    );
    const current = makeSession();
    const other = makeSession({ userId: current.userId });
    await sessions.create(current);
    await sessions.create(other);

    await Promise.all([logout.execute(current.id), logout.execute(current.id)]);

    expect(await sessions.findValidByUserId(current.userId)).toEqual([other]);
    expect(events).toEqual([
      expect.objectContaining({
        eventName: 'identity.session.revoked',
        aggregateId: current.id,
        payload: { userId: current.userId.toString(), reason: 'logout' },
      }),
    ]);
  });

  it('allows logout to be retried after the session has been removed', async () => {
    const sessions = new InMemoryIdentitySessionRepository();
    const events: IdentityDomainEvent[] = [];
    const logout = new LogoutUseCase(
      sessions,
      new SessionRevokedPublisher((event) => {
        events.push(event);
      })
    );

    await expect(logout.execute(UniqueEntityID.create())).resolves.toEqual(right(undefined));
    expect(events).toEqual([]);
  });
});
