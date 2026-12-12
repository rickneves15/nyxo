import type { User } from '../../enterprise/entities/user.entity';
import { UserCreatedEvent } from '../../enterprise/events/identity-events';
import type { PublishIdentityEvent } from './publish-identity-event';

export class UserCreatedPublisher {
  constructor(private readonly emit: PublishIdentityEvent) {}

  async publish(user: User): Promise<void> {
    await this.emit(
      new UserCreatedEvent(user.id, { email: user.email.value, userType: user.userType })
    );
  }
}
