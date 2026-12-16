import { randomBytes } from 'node:crypto'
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

  // Seed the public-domain demo catalog: 1 Serie + 50 Chapters.
  const serieData: NewSerie = {
    title: 'One Piece (Public Domain Demo)',
    alternativeTitles: ['One Piece'],
    author: 'Eiichiro Oda',
    artist: 'Eiichiro Oda',
    publisher: 'Shueisha',
    status: 'ongoing',
    demographics: ['shounen'],
    genres: ['action', 'adventure', 'fantasy'],
    synopsis: 'Public-domain demo for NYXO...',
    coverImageUrl: 'https://picsum.photos/seed/nyxo-onepiece-cover/400/600.jpg',
    readingLayout: 'pages',
    isFullColor: false,
    isPublic: true,
    isOfficial: false,
    createdBy: SEED_CREATOR_ID,
  }

  // Upsert serie by unique title
  const insertedSerie = await db
    .insert(series)
    .values(serieData)
    .onConflictDoUpdate({
      target: series.title,
      set: {
        alternativeTitles: serieData.alternativeTitles,
        author: serieData.author,
        artist: serieData.artist,
        publisher: serieData.publisher,
        status: serieData.status,
        demographics: serieData.demographics,
        genres: serieData.genres,
        synopsis: serieData.synopsis,
        coverImageUrl: serieData.coverImageUrl,
        readingLayout: serieData.readingLayout,
        isFullColor: serieData.isFullColor,
        isPublic: serieData.isPublic,
        isOfficial: serieData.isOfficial,
        updatedAt: new Date(),
      },
    })
    .returning({ id: series.id })

  const serieRow = insertedSerie[0]
  if (!serieRow?.id) {
    throw new Error('Failed to upsert serie')
  }
  const serieId = serieRow.id
  console.log(`Upserted Serie "One Piece (Public Domain Demo)" with ID: ${serieId}`)

  // 50 Chapters (numbers 1-50)
  const chapterData: NewChapter[] = []

  const baseDate = new Date('1997-07-22')

  for (let number = 1; number <= 50; number++) {
    const publishedDate = new Date(baseDate)
    publishedDate.setDate(publishedDate.getDate() + (number - 1) * 7)

    chapterData.push({
      serieId,
      chapterNumber: number,
      title: `Chapter ${number}`,
      volumeNumber: Math.ceil(number / 10),
      language: 'en',
      pageCount: 19,
      publishedDate: publishedDate.toISOString().split('T')[0],
      isSpecial: false,
      sortOrder: number,
      readingLayoutOverride: null,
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
          readingLayoutOverride: chapter.readingLayoutOverride,
        },
      })
  }

  console.log(`Seeded 1 Serie, 50 Chapters`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
