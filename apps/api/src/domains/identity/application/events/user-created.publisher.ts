import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { User } from '@/domains/identity/enterprise/entities/user.entity'
import { UserCreatedEvent } from '@/domains/identity/enterprise/events/identity-events'

export class UserCreatedPublisher {
  constructor(private readonly emit: PublishDomainEvent<UserCreatedEvent>) {}

  async publish(user: User): Promise<void> {
    await this.emit(
      new UserCreatedEvent(user.id, { email: user.email.value, userType: user.userType })
    )
  }
}
