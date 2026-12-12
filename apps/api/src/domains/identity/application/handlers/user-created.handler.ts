import type { User } from '../../enterprise/entities/user.entity';
import { UserCreatedEvent } from '../../enterprise/events/identity-events';
import type { PublishIdentityEvent } from '../ports/publish-identity-event';

export class UserCreatedHandler {
  constructor(private readonly publish: PublishIdentityEvent) {}

  handle(user: User): void {
    this.publish(
      new UserCreatedEvent(user.id, { email: user.email.value, userType: user.userType })
    );
  }
}
