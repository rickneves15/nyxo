import { describe, expect, it } from 'vitest';
import { makeSession } from '@/test/factories/make-session';
import { InMemoryIdentitySessionRepository } from '@/test/repositories/in-memory-identity-session-repository';
import { right } from '../../../../core/either';
import type { IdentityDomainEvent } from '../../enterprise/events/identity-events';
import { SessionRevokedPublisher } from '../events/session-revoked.publisher';
import { RevokeSessionUseCase } from './revoke-session.use-case';

async function setup(onEvent?: (event: IdentityDomainEvent) => void | Promise<void>) {
  const sessions = new InMemoryIdentitySessionRepository();
  const events: IdentityDomainEvent[] = [];
  const revoke = new RevokeSessionUseCase(
    sessions,
    new SessionRevokedPublisher((event) => {
      events.push(event);
      return onEvent?.(event);
    })
  );
  const current = makeSession();
  const otherDevice = makeSession({ userId: current.userId });
  const otherUser = makeSession();
  for (const session of [current, otherDevice, otherUser]) {
    await sessions.create(session);
  }
  return {
    revoke,
    actor: { userId: current.userId, sessionId: current.id },
    events,
    sessions,
    current,
    otherDevice,
    otherUser,
  };
}

describe('RevokeSessionUseCase', () => {
  it('revokes the current session when the input omits a target', async () => {
    const { revoke, actor, sessions, otherDevice } = await setup();

    await expect(revoke.execute({}, actor)).resolves.toEqual(right(undefined));

    expect(await sessions.findValidByUserId(actor.userId)).toEqual([otherDevice]);
  });

  it('revokes a specific session only if it belongs to the authenticated user', async () => {
    const { actor, current, events, otherDevice, otherUser, revoke, sessions } = await setup();

    await revoke.execute({ sessionId: otherUser.id }, actor);
    await revoke.execute({ sessionId: otherDevice.id }, actor);

    expect(await sessions.findValidByUserId(actor.userId)).toEqual([current]);
    expect(await sessions.findValidByUserId(otherUser.userId)).toEqual([otherUser]);
    expect(events.map((event) => event.aggregateId)).toEqual([otherDevice.id]);
  });

  it('revokes all sessions for the authenticated user when the target is null', async () => {
    const { actor, current, events, otherDevice, otherUser, revoke, sessions } = await setup();

    await revoke.execute({ sessionId: null }, actor);
    await revoke.execute({ sessionId: null }, actor);

    expect(await sessions.findValidByUserId(actor.userId)).toEqual([]);
    expect(await sessions.findValidByUserId(otherUser.userId)).toEqual([otherUser]);
    expect(events.map((event) => event.aggregateId)).toEqual([current.id, otherDevice.id]);
    expect(events.map((event) => event.payload.reason)).toEqual(['revoke_all', 'revoke_all']);
  });

  it('completes revocation and attempts every notification if delivery fails', async () => {
    const { actor, events, revoke, sessions } = await setup(async () => {
      throw new Error('Notification delivery failed');
    });

    await expect(revoke.execute({ sessionId: null }, actor)).resolves.toEqual(right(undefined));
    expect(await sessions.findValidByUserId(actor.userId)).toEqual([]);
    expect(events).toHaveLength(2);
  });
});
