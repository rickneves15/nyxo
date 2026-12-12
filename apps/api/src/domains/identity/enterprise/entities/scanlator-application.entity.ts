import { Entity } from '../../../../core/entities/entity';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';

export enum ScanlatorApplicationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface ScanlatorApplicationProps {
  id: UniqueEntityID;
  userId: UniqueEntityID;
  status: ScanlatorApplicationStatus;
  experience: string;
  languages: string[];
  roles: string[];
  portfolioUrl: string | null;
  reviewedBy: UniqueEntityID | null;
  reviewReason: string | null;
  canReapplyAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScanlatorApplicationProps {
  userId: UniqueEntityID;
  experience: string;
  languages: string[];
  roles: string[];
  portfolioUrl?: string;
  id?: UniqueEntityID;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * ScanlatorApplication entity representing a user's application to become a scanlator.
 */
export class ScanlatorApplication extends Entity<ScanlatorApplicationProps> {
  private constructor(props: ScanlatorApplicationProps) {
    super(props);
  }

  static create(props: CreateScanlatorApplicationProps): ScanlatorApplication {
    const now = new Date();

    return new ScanlatorApplication({
      id: props.id ?? UniqueEntityID.create(),
      userId: props.userId,
      status: ScanlatorApplicationStatus.PENDING,
      experience: props.experience,
      languages: props.languages,
      roles: props.roles,
      portfolioUrl: props.portfolioUrl ?? null,
      reviewedBy: null,
      reviewReason: null,
      canReapplyAt: null,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  static reconstitute(props: ScanlatorApplicationProps): ScanlatorApplication {
    return new ScanlatorApplication(props);
  }

  get id(): UniqueEntityID {
    return this.props.id;
  }

  get userId(): UniqueEntityID {
    return this.props.userId;
  }

  get status(): ScanlatorApplicationStatus {
    return this.props.status;
  }

  get experience(): string {
    return this.props.experience;
  }

  get languages(): string[] {
    return this.props.languages;
  }

  get roles(): string[] {
    return this.props.roles;
  }

  get portfolioUrl(): string | null {
    return this.props.portfolioUrl;
  }

  get reviewedBy(): UniqueEntityID | null {
    return this.props.reviewedBy;
  }

  get reviewReason(): string | null {
    return this.props.reviewReason;
  }

  get canReapplyAt(): Date | null {
    return this.props.canReapplyAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /**
   * Approves the scanlator application.
   */
  approve(reviewedBy: UniqueEntityID): void {
    if (this.props.status !== ScanlatorApplicationStatus.PENDING) {
      throw new Error('Only pending applications can be approved');
    }
    this.props.status = ScanlatorApplicationStatus.APPROVED;
    this.props.reviewedBy = reviewedBy;
    this.props.canReapplyAt = null;
    this.props.updatedAt = new Date();
  }

  /**
   * Rejects the scanlator application.
   */
  reject(reviewedBy: UniqueEntityID, reason: string): void {
    if (this.props.status !== ScanlatorApplicationStatus.PENDING) {
      throw new Error('Only pending applications can be rejected');
    }
    if (!reason || reason.trim().length === 0) {
      throw new Error('Review reason is required when rejecting an application');
    }
    this.props.status = ScanlatorApplicationStatus.REJECTED;
    this.props.reviewedBy = reviewedBy;
    this.props.reviewReason = reason.trim();
    this.props.canReapplyAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days from now
    this.props.updatedAt = new Date();
  }

  /**
   * Checks if the user can reapply.
   */
  canReapply(): boolean {
    if (this.props.status !== ScanlatorApplicationStatus.REJECTED) {
      return true;
    }
    if (!this.props.canReapplyAt) {
      return false;
    }
    return new Date() >= this.props.canReapplyAt;
  }

  equals(other: ScanlatorApplication): boolean {
    return other instanceof ScanlatorApplication && this.id.equals(other.id);
  }
}
