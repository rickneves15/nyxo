import { relations } from 'drizzle-orm';
import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';

export const userTypeEnum = pgEnum('user_type', [
  'reader',
  'scanlator',
  'community_moderator',
  'platform_admin',
]);

export const userStatusEnum = pgEnum('user_status', [
  'pending_verification',
  'pending_approval',
  'active',
  'suspended',
  'banned',
  'deleted',
]);

const generateId = () => UniqueEntityID.create().value;

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    email: varchar('email', { length: 320 }).notNull(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    userType: userTypeEnum('user_type').notNull().default('reader'),
    status: userStatusEnum('status').notNull().default('pending_verification'),
    emailVerifiedAt: timestamp('email_verified_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueEmail: unique().on(t.email),
    emailIdx: index('users_email_idx').on(t.email),
  })
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    refreshTokenHash: varchar('refresh_token_hash', { length: 255 }).notNull(),
    deviceBrowser: varchar('device_browser', { length: 100 }).notNull(),
    deviceOs: varchar('device_os', { length: 100 }).notNull(),
    userAgent: text('user_agent').notNull(),
    ipAddress: varchar('ip_address', { length: 45 }).notNull(),
    lastSeenAt: timestamp('last_seen_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    userIdIdx: index('sessions_user_id_idx').on(t.userId),
    refreshTokenHashIdx: index('sessions_refresh_token_hash_idx').on(t.refreshTokenHash),
    validSessionIdx: index('sessions_valid_idx').on(t.userId, t.revokedAt, t.expiresAt),
  })
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
