import { drizzle } from 'drizzle-orm/node-postgres'
import { describe, expect, it } from 'vitest'
import {
  chapters,
  correctionRequests,
  serieRelationshipSuggestions,
  serieRelationships,
  serieSuggestions,
  series,
} from './catalog'

const db = drizzle.mock()
const uuidV7Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const legacySerieId = 'a8cd7461-f156-4e5a-8705-205083f67e64'
const legacyUserId = '01a26340-d973-7140-904e-f0732a1e55e8'
const chapterData = { serieId: legacySerieId, chapterNumber: '1', language: 'en' }

describe('catalog UUID defaults', () => {
  it('generates a UUID v7 when inserting a Serie without an ID', () => {
    const { params } = db
      .insert(series)
      .values({
        title: 'Demo',
        author: 'Demo',
        status: 'ongoing',
        readingLayout: 'pages',
        createdBy: legacyUserId,
      })
      .toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
  })

  it('generates a new Chapter ID while preserving a legacy Serie reference', () => {
    const { params } = db.insert(chapters).values(chapterData).toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
    expect(params[1]).toBe(legacySerieId)
  })

  it('preserves an explicitly supplied legacy Chapter ID', () => {
    const legacyChapterId = 'd7c235af-4ee2-44e3-8dc5-acf930e91641'
    const { params } = db
      .insert(chapters)
      .values({ ...chapterData, id: legacyChapterId })
      .toSQL()

    expect(params[0]).toBe(legacyChapterId)
  })

  it('generates a UUID v7 for SerieRelationship', () => {
    const { params } = db
      .insert(serieRelationships)
      .values({
        fromSerieId: legacySerieId,
        toSerieId: 'b8cd7461-f156-4e5a-8705-205083f67e65',
        type: 'sequel',
        createdBy: legacyUserId,
      })
      .toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
  })

  it('generates a UUID v7 for SerieSuggestion', () => {
    const { params } = db
      .insert(serieSuggestions)
      .values({
        title: 'New Serie',
        author: 'Author',
        readingLayout: 'pages',
        evidence: 'Evidence for suggestion',
        submittedBy: legacyUserId,
      })
      .toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
  })

  it('generates a UUID v7 for SerieRelationshipSuggestion', () => {
    const { params } = db
      .insert(serieRelationshipSuggestions)
      .values({
        fromSerieId: legacySerieId,
        toSerieId: 'b8cd7461-f156-4e5a-8705-205083f67e65',
        type: 'prequel',
        evidence: 'Evidence for relationship',
        submittedBy: legacyUserId,
      })
      .toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
  })

  it('generates a UUID v7 for CorrectionRequest', () => {
    const { params } = db
      .insert(correctionRequests)
      .values({
        serieId: legacySerieId,
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
        evidence: 'Evidence for correction',
        submittedBy: legacyUserId,
      })
      .toSQL()

    expect(params[0]).toMatch(uuidV7Pattern)
  })
})
