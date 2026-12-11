import { eq } from 'drizzle-orm';
import { db } from './client';
import { chapters, type NewChapter, type NewSerie, series } from './schema';

// Stable placeholder until the seeded operator is persisted by the identity module.
const SEED_CREATOR_ID = '01a26340-d973-7140-904e-f0732a1e55e8';

async function main() {
  console.log('Seeding database...');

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
  };

  const existingSerie = await db
    .select()
    .from(series)
    .where(eq(series.title, 'One Piece'))
    .limit(1);

  let serieId: string;

  if (existingSerie.length > 0) {
    const found = existingSerie[0];
    if (!found) throw new Error('Unexpected empty result');
    serieId = found.id;
    console.log(`Serie "One Piece" already exists with ID: ${serieId}`);
  } else {
    const inserted = await db.insert(series).values(serieData).returning({ id: series.id });
    const newSerie = inserted[0];
    if (!newSerie?.id) {
      throw new Error('Failed to create serie');
    }
    serieId = newSerie.id;
    console.log(`Created Serie "One Piece" with ID: ${serieId}`);
  }

  // Create 50 Chapters using ON CONFLICT upsert
  const chapterData: NewChapter[] = Array.from({ length: 50 }, (_, i) => {
    const chapterNumber = (i + 1).toString();
    const publishedDate = new Date();
    publishedDate.setDate(publishedDate.getDate() - (50 - i) * 7);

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
    };
  });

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
      });
  }

  console.log('Seeded 1 Serie, 50 Chapters');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
