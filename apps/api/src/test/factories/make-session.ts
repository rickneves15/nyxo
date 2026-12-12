import { faker } from '@faker-js/faker';
import {
  type CreateSessionProps,
  Session,
} from '@/domains/identity/enterprise/entities/session.entity';
import { UniqueEntityID } from '../../core/value-objects/unique-entity-id';

export function makeSession(
  override: Partial<CreateSessionProps> = {},
  id?: UniqueEntityID
): Session {
  const userAgent = override.deviceInfo?.userAgent ?? faker.internet.userAgent();
  const browser = override.deviceInfo?.browser ?? 'Chrome';
  const os = override.deviceInfo?.os ?? 'Windows';

  const props: CreateSessionProps = {
    userId: override.userId ?? UniqueEntityID.create(),
    refreshTokenHash:
      override.refreshTokenHash ?? faker.string.hexadecimal({ length: 64, prefix: '' }),
    deviceInfo: {
      browser,
      os,
      userAgent,
    },
    ipAddress: override.ipAddress ?? faker.internet.ipv4(),
    expiresAt: override.expiresAt ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ...override,
  };

  if (id) {
    props.id = id;
  }

  const session = Session.create(props);

  return session;
}
