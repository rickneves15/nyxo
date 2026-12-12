import { describe, expect, it } from 'vitest';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import { ScanlatorApplication, ScanlatorApplicationStatus } from './scanlator-application.entity';

describe('ScanlatorApplication', () => {
  const userId = UniqueEntityID.create();
  const reviewerId = UniqueEntityID.create();

  describe('create', () => {
    it('should create a scanlator application with default values', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years of translation experience',
        languages: ['en', 'ja'],
        roles: ['translator', 'cleaner'],
        portfolioUrl: 'https://portfolio.example.com',
      });

      expect(application.id).toBeInstanceOf(UniqueEntityID);
      expect(application.userId).toBe(userId);
      expect(application.status).toBe(ScanlatorApplicationStatus.PENDING);
      expect(application.experience).toBe('2 years of translation experience');
      expect(application.languages).toEqual(['en', 'ja']);
      expect(application.roles).toEqual(['translator', 'cleaner']);
      expect(application.portfolioUrl).toBe('https://portfolio.example.com');
      expect(application.reviewedBy).toBeNull();
      expect(application.reviewReason).toBeNull();
      expect(application.canReapplyAt).toBeNull();
      expect(application.createdAt).toBeInstanceOf(Date);
      expect(application.updatedAt).toBeInstanceOf(Date);
    });

    it('should create an application without portfolio URL', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years of translation experience',
        languages: ['en', 'ja'],
        roles: ['translator'],
      });

      expect(application.portfolioUrl).toBeNull();
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute an application from props', () => {
      const id = UniqueEntityID.create();
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');
      const canReapplyAt = new Date('2024-01-15');

      const application = ScanlatorApplication.reconstitute({
        id,
        userId,
        status: ScanlatorApplicationStatus.REJECTED,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
        portfolioUrl: null,
        reviewedBy: reviewerId,
        reviewReason: 'Insufficient experience',
        canReapplyAt,
        createdAt,
        updatedAt,
      });

      expect(application.id).toBe(id);
      expect(application.status).toBe(ScanlatorApplicationStatus.REJECTED);
      expect(application.reviewedBy).toBe(reviewerId);
      expect(application.reviewReason).toBe('Insufficient experience');
      expect(application.canReapplyAt).toBe(canReapplyAt);
      expect(application.createdAt).toBe(createdAt);
      expect(application.updatedAt).toBe(updatedAt);
    });
  });

  describe('approve', () => {
    it('should approve a pending application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });

      application.approve(reviewerId);

      expect(application.status).toBe(ScanlatorApplicationStatus.APPROVED);
      expect(application.reviewedBy).toBe(reviewerId);
      expect(application.reviewReason).toBeNull();
      expect(application.canReapplyAt).toBeNull();
      expect(application.updatedAt).toBeInstanceOf(Date);
    });

    it('should throw when approving non-pending application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });
      application.approve(reviewerId);

      expect(() => application.approve(reviewerId)).toThrow(
        'Only pending applications can be approved'
      );
    });
  });

  describe('reject', () => {
    it('should reject a pending application with reason', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });

      application.reject(reviewerId, 'Insufficient experience');

      expect(application.status).toBe(ScanlatorApplicationStatus.REJECTED);
      expect(application.reviewedBy).toBe(reviewerId);
      expect(application.reviewReason).toBe('Insufficient experience');
      expect(application.canReapplyAt).toBeInstanceOf(Date);
      expect(application.canReapplyAt?.getTime()).toBeGreaterThan(Date.now());
      expect(application.updatedAt).toBeInstanceOf(Date);
    });

    it('should throw when rejecting non-pending application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });
      application.approve(reviewerId);

      expect(() => application.reject(reviewerId, 'Reason')).toThrow(
        'Only pending applications can be rejected'
      );
    });

    it('should throw when rejecting without reason', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });

      expect(() => application.reject(reviewerId, '')).toThrow(
        'Review reason is required when rejecting an application'
      );
      expect(() => application.reject(reviewerId, '   ')).toThrow(
        'Review reason is required when rejecting an application'
      );
    });
  });

  describe('canReapply', () => {
    it('should return true for pending application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });

      expect(application.canReapply()).toBe(true);
    });

    it('should return true for approved application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });
      application.approve(reviewerId);

      expect(application.canReapply()).toBe(true);
    });

    it('should return false for recently rejected application', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
      });
      application.reject(reviewerId, 'Insufficient experience');

      expect(application.canReapply()).toBe(false);
    });

    it('should return true for rejected application after cooldown', () => {
      const application = ScanlatorApplication.reconstitute({
        id: UniqueEntityID.create(),
        userId,
        status: ScanlatorApplicationStatus.REJECTED,
        experience: '2 years',
        languages: ['en'],
        roles: ['translator'],
        portfolioUrl: null,
        reviewedBy: reviewerId,
        reviewReason: 'Insufficient experience',
        canReapplyAt: new Date(Date.now() - 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(application.canReapply()).toBe(true);
    });
  });

  describe('equals', () => {
    it('should return true for same application id', () => {
      const id = UniqueEntityID.create();
      const app1 = ScanlatorApplication.reconstitute({
        id,
        userId,
        status: ScanlatorApplicationStatus.PENDING,
        experience: 'exp1',
        languages: ['en'],
        roles: ['translator'],
        portfolioUrl: null,
        reviewedBy: null,
        reviewReason: null,
        canReapplyAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const app2 = ScanlatorApplication.reconstitute({
        id,
        userId,
        status: ScanlatorApplicationStatus.APPROVED,
        experience: 'exp2',
        languages: ['ja'],
        roles: ['cleaner'],
        portfolioUrl: 'url',
        reviewedBy: reviewerId,
        reviewReason: 'reason',
        canReapplyAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      expect(app1.equals(app2)).toBe(true);
    });

    it('should return false for different application id', () => {
      const app1 = ScanlatorApplication.create({
        userId,
        experience: 'exp',
        languages: ['en'],
        roles: ['translator'],
      });
      const app2 = ScanlatorApplication.create({
        userId,
        experience: 'exp',
        languages: ['en'],
        roles: ['translator'],
      });
      expect(app1.equals(app2)).toBe(false);
    });

    it('should return false for non-ScanlatorApplication objects', () => {
      const application = ScanlatorApplication.create({
        userId,
        experience: 'exp',
        languages: ['en'],
        roles: ['translator'],
      });
      expect(application.equals({ id: application.id } as unknown as ScanlatorApplication)).toBe(
        false
      );
      expect(application.equals(null as unknown as ScanlatorApplication)).toBe(false);
    });
  });
});
