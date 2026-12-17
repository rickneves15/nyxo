import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { UserCreatedPublisher } from '@/domains/identity/application/events/user-created.publisher'
import { Session } from '@/domains/identity/enterprise/entities/session.entity'
import { User, UserStatus, UserType } from '@/domains/identity/enterprise/entities/user.entity'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import { digestRefreshToken } from '@/infra/cryptography/digest-refresh-token'
import { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { db } from './client'
import { chapters, type NewChapter, type NewSerie, series } from './schema/catalog'
import { seedPilotWorkflow } from './seed-pilot-workflow'

// Stable creator ID for the existing catalog fixture.
const SEED_CREATOR_ID = '01a26340-d973-7140-904e-f0732a1e55e8'
const SEED_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

async function seedAdmin() {
  const admin = User.create({
    email: Email.create('admin@nyxo.local'),
    passwordHash: await PasswordHash.createFromPlain('changeme123'),
    userType: UserType.PLATFORM_ADMIN,
    status: UserStatus.ACTIVE,
  })

  const { inserted, operatorId } = await db.transaction(async (transaction) => {
    const users = new DrizzleUserRepository(transaction)
    if (!(await users.insertIfEmailAbsent(admin))) {
      const existing = await users.findByEmailOrThrow(admin.email)
      return { inserted: false, operatorId: existing.id }
    }

    const createdAt = new Date()
    const sessions = new DrizzleSessionRepository(transaction)
    await sessions.create(
      Session.create({
        userId: admin.id,
        refreshTokenHash: digestRefreshToken(randomBytes(32).toString('hex')),
        deviceInfo: { browser: 'unknown', os: 'unknown', userAgent: 'seed' },
        ipAddress: '127.0.0.1',
        createdAt,
        expiresAt: new Date(createdAt.getTime() + SEED_SESSION_TTL_MS),
      })
    )
    return { inserted: true, operatorId: admin.id }
  })

  if (inserted) {
    await new UserCreatedPublisher((event) => console.log(event)).publish(admin)
    console.log(`Seeded admin user: ${admin.email.value}`)
  }
  return operatorId
}

async function seedCatalog() {
  const chapterCount = 50
  const serieData: NewSerie = {
    title: 'Shiranui',
    alternativeTitles: ['シラヌイ', 'Shiranui'],
    author: 'NYXO Pilot',
    artist: 'NYXO Pilot',
    publisher: 'NYXO',
    status: 'completed',
    demographics: ['seinen'],
    genres: ['slice_of_life', 'drama'],
    synopsis:
      'Fictional catalog fixture for the NYXO solo production workflow. The fixture contains no artwork.',
    coverImageUrl: 'https://example.com/shiranui-cover.jpg',
    readingLayout: 'pages',
    isFullColor: false,
    isPublic: true,
    isOfficial: false,
    createdBy: SEED_CREATOR_ID,
  }

  const openingChapters = [
    { title: 'The Wandering Blade', publishedDate: '2024-01-07' },
    { title: 'Echoes of the Past', publishedDate: '2024-01-14' },
    { title: 'The Spirit Bridge', publishedDate: '2024-01-21' },
    { title: 'Shadows Lengthen', publishedDate: '2024-01-28' },
    { title: 'Dawn Breaks', publishedDate: '2024-02-04' },
  ]

  await db.transaction(async (transaction) => {
    await transaction.insert(series).values(serieData).onConflictDoNothing({ target: series.title })
    const [serie] = await transaction
      .select({ id: series.id })
      .from(series)
      .where(eq(series.title, serieData.title))
    if (!serie) throw new Error('Failed to find the Shiranui fixture')

    const chapterData = Array.from({ length: chapterCount }, (_, index): NewChapter => {
      const number = index + 1
      const openingChapter = openingChapters[index]
      return {
        serieId: serie.id,
        chapterNumber: number,
        title: openingChapter?.title ?? `Chapter ${number}`,
        volumeNumber: Math.ceil(number / 10),
        language: 'en',
        pageCount: 6,
        publishedDate: openingChapter?.publishedDate,
        sortOrder: number,
      }
    })

    await transaction
      .insert(chapters)
      .values(chapterData)
      .onConflictDoNothing({
        target: [chapters.serieId, chapters.chapterNumber, chapters.language],
      })
  })
  console.log(`Seeded the Shiranui catalog (${chapterCount} chapter slots)`)
}

async function main() {
  console.log('Seeding database...')
  const operatorId = await seedAdmin()
  await seedPilotWorkflow(db, operatorId)
  await seedCatalog()
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
