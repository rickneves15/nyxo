import type { UniqueEntityID } from '@nyxo/types';

export interface RevokeSessionInput {
  sessionId?: UniqueEntityID | null;
}

export interface AuthenticatedSession {
  userId: UniqueEntityID;
  sessionId: UniqueEntityID;
}
