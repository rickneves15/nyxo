import type { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';

export interface RevokeSessionInput {
  sessionId?: UniqueEntityID | null;
}

export interface AuthenticatedSession {
  userId: UniqueEntityID;
  sessionId: UniqueEntityID;
}
