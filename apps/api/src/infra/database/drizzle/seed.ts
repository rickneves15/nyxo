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

  const inserted = await db.transaction(async (transaction) => {
    const users = new DrizzleUserRepository(transaction)
    if (!(await users.insertIfEmailAbsent(admin))) {
      return false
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
    return true
  })

  if (inserted) {
    await new UserCreatedPublisher((event) => console.log(event)).publish(admin)
    console.log(`Seeded admin user: ${admin.email.value}`)
  }
}

async function main() {
  console.log('Seeding database...')
  await seedAdmin()

  // Upsert the Serie "One Piece"
  const serieData: NewSerie = {
    title: 'One Piece',
    alternativeTitles: ['ワンピース', 'One Piece'],
    author: 'Eiichiro Oda',
    artist: 'Eiichiro Oda',
    publisher: 'Shueisha',
    status: 'ongoing',
    demographics: 'shounen',
    genres: ['action', 'adventure', 'fantasy', 'comedy'],
    synopsis:
      'Monkey D. Luffy sets off on an adventure to find the legendary One Piece and become the King of the Pirates!',
    coverImageUrl: 'https://example.com/one-piece-cover.jpg',
    readingLayout: 'pages',
    isFullColor: false,
    isPublic: true,
    isOfficial: false,
    createdBy: SEED_CREATOR_ID,
  }

  const existingSerie = await db.select().from(series).where(eq(series.title, 'One Piece')).limit(1)

  let serieId: string

  if (existingSerie.length > 0) {
    const found = existingSerie[0]
    if (!found) throw new Error('Unexpected empty result')
    serieId = found.id
    console.log(`Serie "One Piece" already exists with ID: ${serieId}`)
  } else {
    const inserted = await db.insert(series).values(serieData).returning({ id: series.id })
    const newSerie = inserted[0]
    if (!newSerie?.id) {
      throw new Error('Failed to create serie')
    }
    serieId = newSerie.id
    console.log(`Created Serie "One Piece" with ID: ${serieId}`)
  }

  // Create 50 Chapters using ON CONFLICT upsert
  const chapterData: NewChapter[] = Array.from({ length: 50 }, (_, i) => {
    const chapterNumber = (i + 1).toString()
    const publishedDate = new Date()
    publishedDate.setDate(publishedDate.getDate() - (50 - i) * 7)

    return {
      serieId,
      chapterNumber,
      title: `Chapter ${chapterNumber}`,
      volumeNumber: Math.ceil((i + 1) / 10),
      language: 'en',
      pageCount: 19,
      publishedDate: publishedDate.toISOString().split('T')[0],
      isSpecial: false,
      sortOrder: i + 1,
    }
  })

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

  console.log('Seeded 1 Serie, 50 Chapters')
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
