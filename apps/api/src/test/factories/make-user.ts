import { faker } from '@faker-js/faker';
import {
  type CreateUserProps,
  User,
  UserStatus,
  UserType,
} from '@/domains/identity/enterprise/entities/user.entity';
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo';
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo';
import type { UniqueEntityID } from '../../core/value-objects/unique-entity-id';

export async function makeUser(
  override: Partial<CreateUserProps> = {},
  id?: UniqueEntityID
): Promise<User> {
  const email = Email.create(override.email?.value ?? faker.internet.email());

  // If passwordHash is provided in override, use it; otherwise generate from plain password
  const passwordHash =
    override.passwordHash ??
    (await PasswordHash.createFromPlain(faker.internet.password({ length: 10 })));

  const props: CreateUserProps = {
    email,
    passwordHash,
    userType: override.userType ?? UserType.READER,
    status: override.status ?? UserStatus.PENDING_VERIFICATION,
    emailVerifiedAt: override.emailVerifiedAt ?? null,
    ...override,
  };

  if (id) {
    props.id = id;
  }

  const user = User.create(props);

  return user;
}

export async function makeActiveUser(
  override: Partial<CreateUserProps> = {},
  id?: UniqueEntityID
): Promise<User> {
  const user = await makeUser(
    { ...override, status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
    id
  );
  return user;
}
