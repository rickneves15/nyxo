import type { User } from '@/domains/identity/enterprise/entities/user.entity';
import type { UserRepositoryInterface } from '@/domains/identity/enterprise/repositories/user.repository.interface';
import type { Email } from '@/domains/identity/enterprise/value-objects/email.vo';
import type { UniqueEntityID } from '../../core/value-objects/unique-entity-id';

export class InMemoryUserRepository implements UserRepositoryInterface {
  public items: User[] = [];

  async findByEmail(email: Email): Promise<User | null> {
    const user = this.items.find((item) => item.email.value === email.value);

    if (!user) {
      return null;
    }

    return user;
  }

  async findById(id: UniqueEntityID): Promise<User | null> {
    const user = this.items.find((item) => item.id.equals(id));

    if (!user) {
      return null;
    }

    return user;
  }

  async findByEmailOrThrow(email: Email): Promise<User> {
    const user = await this.findByEmail(email);
    if (!user) {
      throw new Error(`User with email ${email.value} not found`);
    }
    return user;
  }

  async save(user: User): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id.equals(user.id));

    if (itemIndex >= 0) {
      this.items[itemIndex] = user;
    } else {
      this.items.push(user);
    }
  }

  async existsByEmail(email: Email): Promise<boolean> {
    return this.items.some((item) => item.email.value === email.value);
  }
}
