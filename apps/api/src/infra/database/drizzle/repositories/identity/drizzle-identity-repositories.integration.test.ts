import { eq, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UserStatus } from '@/domains/identity/enterprise/entities/user.entity'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import type { DB } from '@/infra/database/drizzle/client'
import { drizzleSchema } from '@/infra/database/drizzle/drizzle-schema'
import { users as usersTable } from '@/infra/database/drizzle/schema/identity'
import { makeSession } from '@/test/factories/make-session'
import { makeActiveUser } from '@/test/factories/make-user'
import type { DrizzleSessionRepository } from './drizzle-session.repository'
import type { DrizzleUserRepository } from './drizzle-user.repository'

const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('Identity repositories on PostgreSQL', () => {
  let database: DB
  let pool: Pool
  let users: DrizzleUserRepository
  let sessions: DrizzleSessionRepository
  let passwordHash: PasswordHash
  const userIds: string[] = []

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', databaseUrl)
    const [{ DrizzleUserRepository }, { DrizzleSessionRepository }] = await Promise.all([
      import('./drizzle-user.repository.js'),
      import('./drizzle-session.repository.js'),
    ])
    pool = new Pool({ connectionString: databaseUrl, options: '-c lock_timeout=1000' })
    database = drizzle(pool, { schema: drizzleSchema })
    users = new DrizzleUserRepository(database)
    sessions = new DrizzleSessionRepository(database)
    passwordHash = await PasswordHash.createFromPlain('fixture repository password')
  })

  afterEach(async () => {
    if (userIds.length > 0) {
      await database.delete(usersTable).where(inArray(usersTable.id, userIds))
      userIds.length = 0
    }
  })

  afterAll(async () => {
    try {
      await pool?.end()
    } finally {
      vi.unstubAllEnvs()
    }
  })

  async function createUser() {
    const id = UniqueEntityID.create()
    const user = await makeActiveUser(
      { email: Email.create(`${id.value}@example.test`), passwordHash },
      id
    )
    userIds.push(id.value)
    await users.save(user)
    return user
  }

  it('round-trips a User and persists an upsert without replacing identity or creation time', async () => {
    const user = await createUser()
    expect(await users.existsByEmail(user.email)).toBe(true)
    expect(await users.findByEmail(user.email)).toEqual(user)

    user.suspend()
    await users.save(user)

    expect(await users.findById(user.id)).toMatchObject({
      id: user.id,
      status: UserStatus.SUSPENDED,
      createdAt: user.createdAt,
    })
    expect(await users.findById(UniqueEntityID.create())).toBeNull()
  })

  it('filters expired sessions and revokes an unrevoked session only for its owner', async () => {
    const user = await createUser()
    const active = makeSession({ userId: user.id })
    const expired = makeSession({ userId: user.id, expiresAt: new Date(0) })
    await sessions.create(active)
    await sessions.create(expired)

    expect(await sessions.findValidByRefreshTokenHash(active.refreshTokenHash)).toEqual(active)
    expect(await sessions.findValidByRefreshTokenHash(expired.refreshTokenHash)).toBeNull()
    expect(await sessions.revokeOnce(expired.id, UniqueEntityID.create())).toBeNull()
    expect((await sessions.revokeOnce(expired.id, user.id))?.isRevoked()).toBe(true)
    expect(await sessions.revokeOnce(expired.id, user.id)).toBeNull()
    expect(await sessions.findValidByUserId(user.id)).toEqual([active])
  })

  it('rolls back revocation if the replacement insert fails', async () => {
    const user = await createUser()
    const current = makeSession({ userId: user.id })
    await sessions.create(current)

    await expect(sessions.rotate(current.id, current)).rejects.toMatchObject({
      cause: { code: '23505' },
    })
    expect(await sessions.findValidByRefreshTokenHash(current.refreshTokenHash)).toEqual(current)
  })

  it('commits only one concurrent replacement and keeps the revoked session record', async () => {
    const user = await createUser()
    const current = makeSession({ userId: user.id })
    const first = makeSession({ userId: user.id })
    const second = makeSession({ userId: user.id })
    await sessions.create(current)

    const results = await Promise.all([
      sessions.rotate(current.id, first),
      sessions.rotate(current.id, second),
    ])

    expect(results.filter(Boolean)).toHaveLength(1)
    expect(await sessions.findValidByUserId(user.id)).toEqual([results[0] ? first : second])
    expect((await sessions.findByRefreshTokenHash(current.refreshTokenHash))?.isRevoked()).toBe(
      true
    )
  })

  it('coordinates rotation and bulk revocation under the same User lock', async () => {
    const user = await createUser()
    const other = await createUser()
    const current = makeSession({ userId: user.id })
    const replacement = makeSession({ userId: user.id })
    const unrelated = makeSession({ userId: other.id })
    await sessions.create(current)
    await sessions.create(unrelated)

    await database.transaction(async (transaction) => {
      await transaction
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.id, user.id.value))
        .for('no key update')

      const lockTimeout = { cause: { code: '55P03' } }
      await Promise.all([
        expect(sessions.rotate(current.id, replacement)).rejects.toMatchObject(lockTimeout),
        expect(sessions.revokeAllOnce(user.id)).rejects.toMatchObject(lockTimeout),
      ])
    })

    expect(await sessions.rotate(current.id, replacement)).toBe(true)
    const revoked = await sessions.revokeAllOnce(user.id)
    expect(revoked.map((session) => session.id)).toEqual([replacement.id])
    expect(await sessions.revokeAllOnce(user.id)).toEqual([])
    expect(await sessions.findValidByUserId(user.id)).toEqual([])
    expect(await sessions.findValidByUserId(other.id)).toEqual([unrelated])
  })
})
