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

async function main() {
  console.log('Seeding database...')
  const operatorId = await seedAdmin()
  await seedPilotWorkflow(db, operatorId)

  // Seed fictional catalog metadata for local workflow tests.
  const serieData: NewSerie = {
    title: 'Shiranui',
    alternativeTitles: ['シラヌイ', 'Shiranui'],
    author: 'NYXO Pilot',
    artist: 'NYXO Pilot',
    publisher: 'NYXO',
    status: 'completed',
    demographics: 'seinen',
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

  const existingSerie = await db.select().from(series).where(eq(series.title, 'Shiranui')).limit(1)

  let serieId: string

  if (existingSerie.length > 0) {
    const found = existingSerie[0]
    if (!found) throw new Error('Unexpected empty result')
    serieId = found.id
    console.log(`Serie "Shiranui" already exists with ID: ${serieId}`)
  } else {
    const inserted = await db.insert(series).values(serieData).returning({ id: series.id })
    const newSerie = inserted[0]
    if (!newSerie?.id) {
      throw new Error('Failed to create serie')
    }
    serieId = newSerie.id
    console.log(`Created Serie "Shiranui" with ID: ${serieId}`)
  }

  // Keep the original five pilot fixture chapters and provide 50 sample slots.
  const chapterData: NewChapter[] = [
    {
      serieId,
      chapterNumber: '1',
      title: 'The Wandering Blade',
      volumeNumber: 1,
      language: 'en',
      pageCount: 6,
      publishedDate: '2024-01-07',
      isSpecial: false,
      sortOrder: 1,
    },
    {
      serieId,
      chapterNumber: '2',
      title: 'Echoes of the Past',
      volumeNumber: 1,
      language: 'en',
      pageCount: 6,
      publishedDate: '2024-01-14',
      isSpecial: false,
      sortOrder: 2,
    },
    {
      serieId,
      chapterNumber: '3',
      title: 'The Spirit Bridge',
      volumeNumber: 1,
      language: 'en',
      pageCount: 6,
      publishedDate: '2024-01-21',
      isSpecial: false,
      sortOrder: 3,
    },
    {
      serieId,
      chapterNumber: '4',
      title: 'Shadows Lengthen',
      volumeNumber: 1,
      language: 'en',
      pageCount: 6,
      publishedDate: '2024-01-28',
      isSpecial: false,
      sortOrder: 4,
    },
    {
      serieId,
      chapterNumber: '5',
      title: 'Dawn Breaks',
      volumeNumber: 1,
      language: 'en',
      pageCount: 6,
      publishedDate: '2024-02-04',
      isSpecial: false,
      sortOrder: 5,
    },
  ]

  for (let number = chapterData.length + 1; number <= 50; number++) {
    chapterData.push({
      serieId,
      chapterNumber: String(number),
      title: `Chapter ${number}`,
      volumeNumber: Math.ceil(number / 10),
      language: 'en',
      pageCount: 6,
      isSpecial: false,
      sortOrder: number,
    })
  }

  for (const chapter of chapterData) {
    await db
      .insert(chapters)
      .values(chapter)
      .onConflictDoUpdate({
        target: [chapters.serieId, chapters.chapterNumber, chapters.language],
        set: {
          title: chapter.title,
          volumeNumber: chapter.volumeNumber,
          pageCount: chapter.pageCount,
          publishedDate: chapter.publishedDate,
          isSpecial: chapter.isSpecial,
          sortOrder: chapter.sortOrder,
        },
      })
  }

  console.log(`Seeded 1 Serie, ${chapterData.length} Chapters`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
