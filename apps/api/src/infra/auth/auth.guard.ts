import { type CanActivate, type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { validate as isUuid } from 'uuid';
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id';
import type { User } from '@/domains/identity/enterprise/entities/user.entity';
import type { SessionRepositoryInterface } from '@/domains/identity/enterprise/repositories/session.repository.interface';
import type { UserRepositoryInterface } from '@/domains/identity/enterprise/repositories/user.repository.interface';
import { verifyAccessToken } from '../cryptography/jwt';
import { SKIP_BEARER_AUTH } from './skip-bearer-auth.decorator';

export interface AuthenticatedRequest extends FastifyRequest {
  user: User;
  sessionId: UniqueEntityID;
}

export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionRepositoryInterface,
    private readonly users: UserRepositoryInterface
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (
      this.reflector.getAllAndOverride<boolean>(SKIP_BEARER_AUTH, [
        context.getHandler(),
        context.getClass(),
      ])
    ) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = /^Bearer +(\S+)$/i.exec(request.headers.authorization ?? '')?.[1];
    if (!token) {
      throw new UnauthorizedException('A Bearer access token is required');
    }

    let claims: ReturnType<typeof verifyAccessToken>;
    try {
      claims = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
    if (!isUuid(claims.sub) || !isUuid(claims.sessionId)) {
      throw new UnauthorizedException('Invalid access token');
    }

    const userId = UniqueEntityID.createFromString(claims.sub);
    const sessions = await this.sessions.findValidByUserId(userId);
    const session = sessions.find((candidate) => candidate.id.value === claims.sessionId);
    if (!session) {
      throw new UnauthorizedException('Invalid session');
    }

    const user = await this.users.findById(userId);
    if (!user?.isActive()) {
      throw new UnauthorizedException('Invalid session');
    }
    request.user = user;
    request.sessionId = session.id;
    return true;
  }
}
