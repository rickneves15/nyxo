import { describe, expect, it } from 'vitest'
import {
  catalogChapterSchema,
  catalogChaptersResponseSchema,
  catalogSerieSchema,
  correctionRequestSchema,
  createCorrectionRequestSchema,
  createSerieRelationshipSuggestionRequestSchema,
  createSerieSuggestionRequestSchema,
  reviewRequestSchema,
  serieRelationshipSchema,
  serieRelationshipSuggestionSchema,
  serieSuggestionSchema,
} from './catalog'

describe('catalog HTTP contract validation', () => {
  const validSerie = {
    id: '01a26340-d973-7140-904e-f0732a1e55e8',
    title: 'One Piece',
    alternativeTitles: ['ワンピース'],
    author: 'Eiichiro Oda',
    artist: 'Eiichiro Oda',
    publisher: 'Shueisha',
    status: 'ongoing' as const,
    demographics: 'shounen' as const,
    genres: ['action', 'adventure'],
    synopsis: 'A pirate adventure',
    coverImageUrl: 'https://example.com/cover.jpg',
    readingLayout: 'pages' as const,
    isFullColor: false,
    isPublic: true,
    isOfficial: false,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  }

  const validChapter = {
    id: '01a26340-d973-7140-904e-f0732a1e55e9',
    number: '1',
    title: 'Romance Dawn',
    language: 'en',
    pageCount: 19,
    publishedDate: '1997-07-22',
    isSpecial: false,
    sortOrder: 0,
    serie: {
      id: '01a26340-d973-7140-904e-f0732a1e55e8',
      title: 'One Piece',
    },
  }

  const validRelationship = {
    id: '01a26340-d973-7140-904e-f0732a1e55ea',
    fromSerie: { id: '01a26340-d973-7140-904e-f0732a1e55e8', title: 'One Piece' },
    toSerie: { id: '01a26340-d973-7140-904e-f0732a1e55eb', title: 'One Piece: Episode A' },
    type: 'spin_off' as const,
    note: 'Prequel story',
    createdAt: '2024-01-01T00:00:00.000Z',
  }

  const validSuggestion = {
    id: '01a26340-d973-7140-904e-f0732a1e55ec',
    title: 'New Serie',
    alternativeTitles: ['新シリーズ'],
    author: 'New Author',
    artist: 'New Artist',
    publisher: 'New Publisher',
    serieStatus: 'ongoing' as const,
    demographics: 'seinen' as const,
    genres: ['drama'],
    synopsis: 'A new story',
    coverImageUrl: 'https://example.com/cover2.jpg',
    readingLayout: 'long_strip' as const,
    isFullColor: true,
    evidence: 'This serie should be in the catalog because...',
    suggestionStatus: 'pending' as const,
    submittedBy: '01a26340-d973-7140-904e-f0732a1e55ed',
    reviewedBy: null,
    reviewReason: null,
    reviewedAt: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  }

  const validRelationshipSuggestion = {
    id: '01a26340-d973-7140-904e-f0732a1e55ee',
    fromSerie: { id: '01a26340-d973-7140-904e-f0732a1e55e8', title: 'One Piece' },
    toSerie: { id: '01a26340-d973-7140-904e-f0732a1e55eb', title: 'One Piece: Episode A' },
    type: 'prequel' as const,
    evidence: 'This is a prequel because...',
    status: 'pending' as const,
    submittedBy: '01a26340-d973-7140-904e-f0732a1e55ed',
    reviewedBy: null,
    reviewReason: null,
    reviewedAt: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  }

  const validCorrectionRequest = {
    id: '01a26340-d973-7140-904e-f0732a1e55ef',
    serie: { id: '01a26340-d973-7140-904e-f0732a1e55e8', title: 'One Piece' },
    chapter: null,
    field: 'title',
    currentValue: 'One Piece',
    proposedValue: 'One Piece (Corrected)',
    evidence: 'The title should be...',
    status: 'pending' as const,
    submittedBy: '01a26340-d973-7140-904e-f0732a1e55ed',
    reviewedBy: null,
    reviewReason: null,
    reviewedAt: null,
    canResubmitAt: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  }

  describe('catalogSerieSchema', () => {
    it('accepts a valid serie', () => {
      const result = catalogSerieSchema.safeParse(validSerie)
      expect(result.success).toBe(true)
    })

    it('rejects invalid status', () => {
      const result = catalogSerieSchema.safeParse({ ...validSerie, status: 'invalid' })
      expect(result.success).toBe(false)
    })

    it('rejects invalid readingLayout', () => {
      const result = catalogSerieSchema.safeParse({ ...validSerie, readingLayout: 'invalid' })
      expect(result.success).toBe(false)
    })

    it('rejects invalid UUID', () => {
      const result = catalogSerieSchema.safeParse({ ...validSerie, id: 'not-a-uuid' })
      expect(result.success).toBe(false)
    })

    it('requires required fields', () => {
      const result = catalogSerieSchema.safeParse({})
      expect(result.success).toBe(false)
    })
  })

  describe('catalogChapterSchema', () => {
    it('accepts a valid chapter', () => {
      const result = catalogChapterSchema.safeParse(validChapter)
      expect(result.success).toBe(true)
    })

    it('accepts chapter with nullable fields', () => {
      const chapter = { ...validChapter, title: null, pageCount: null, publishedDate: null }
      const result = catalogChapterSchema.safeParse(chapter)
      expect(result.success).toBe(true)
    })

    it('rejects invalid UUID', () => {
      const result = catalogChapterSchema.safeParse({ ...validChapter, id: 'not-a-uuid' })
      expect(result.success).toBe(false)
    })
  })

  describe('catalogChaptersResponseSchema', () => {
    it('accepts array of chapters', () => {
      const result = catalogChaptersResponseSchema.safeParse({ data: [validChapter] })
      expect(result.success).toBe(true)
    })

    it('accepts empty array', () => {
      const result = catalogChaptersResponseSchema.safeParse({ data: [] })
      expect(result.success).toBe(true)
    })
  })

  describe('serieRelationshipSchema', () => {
    it('accepts a valid relationship', () => {
      const result = serieRelationshipSchema.safeParse(validRelationship)
      expect(result.success).toBe(true)
    })

    it('rejects invalid type', () => {
      const result = serieRelationshipSchema.safeParse({ ...validRelationship, type: 'invalid' })
      expect(result.success).toBe(false)
    })

    it('accepts all valid types', () => {
      const types = ['continuation', 'sequel', 'prequel', 'spin_off', 'related'] as const
      for (const type of types) {
        const result = serieRelationshipSchema.safeParse({ ...validRelationship, type })
        expect(result.success).toBe(true)
      }
    })
  })

  describe('serieSuggestionSchema', () => {
    it('accepts a valid suggestion', () => {
      const result = serieSuggestionSchema.safeParse(validSuggestion)
      expect(result.success).toBe(true)
    })

    it('rejects invalid suggestionStatus', () => {
      const result = serieSuggestionSchema.safeParse({
        ...validSuggestion,
        suggestionStatus: 'invalid',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid serieStatus', () => {
      const result = serieSuggestionSchema.safeParse({ ...validSuggestion, serieStatus: 'invalid' })
      expect(result.success).toBe(false)
    })

    it('accepts all valid suggestion statuses', () => {
      const statuses = ['pending', 'approved', 'rejected'] as const
      for (const status of statuses) {
        const result = serieSuggestionSchema.safeParse({
          ...validSuggestion,
          suggestionStatus: status,
        })
        expect(result.success).toBe(true)
      }
    })
  })

  describe('serieRelationshipSuggestionSchema', () => {
    it('accepts a valid relationship suggestion', () => {
      const result = serieRelationshipSuggestionSchema.safeParse(validRelationshipSuggestion)
      expect(result.success).toBe(true)
    })

    it('rejects invalid status', () => {
      const result = serieRelationshipSuggestionSchema.safeParse({
        ...validRelationshipSuggestion,
        status: 'invalid',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('correctionRequestSchema', () => {
    it('accepts a valid correction request for serie', () => {
      const result = correctionRequestSchema.safeParse(validCorrectionRequest)
      expect(result.success).toBe(true)
    })

    it('accepts a valid correction request for chapter', () => {
      const correction = {
        ...validCorrectionRequest,
        serie: null,
        chapter: { id: '01a26340-d973-7140-904e-f0732a1e55e9', number: '1' },
      }
      const result = correctionRequestSchema.safeParse(correction)
      expect(result.success).toBe(true)
    })

    it('rejects invalid status', () => {
      const result = correctionRequestSchema.safeParse({
        ...validCorrectionRequest,
        status: 'invalid',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('createSerieSuggestionRequestSchema', () => {
    it('accepts a valid create request', () => {
      const request = {
        title: 'New Serie',
        author: 'Author',
        readingLayout: 'pages' as const,
        evidence: 'This serie should be added because...',
      }
      const result = createSerieSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('rejects missing evidence', () => {
      const request = { title: 'New Serie', author: 'Author', readingLayout: 'pages' as const }
      const result = createSerieSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('rejects evidence too short', () => {
      const request = {
        title: 'New Serie',
        author: 'Author',
        readingLayout: 'pages' as const,
        evidence: 'short',
      }
      const result = createSerieSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('accepts optional fields', () => {
      const request = {
        title: 'New Serie',
        alternativeTitles: ['Alt'],
        author: 'Author',
        artist: 'Artist',
        publisher: 'Publisher',
        serieStatus: 'completed' as const,
        demographics: 'josei' as const,
        genres: ['romance'],
        synopsis: 'A story',
        coverImageUrl: 'https://example.com/cover.jpg',
        readingLayout: 'western' as const,
        isFullColor: true,
        evidence: 'Evidence here',
      }
      const result = createSerieSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })
  })

  describe('createSerieRelationshipSuggestionRequestSchema', () => {
    it('accepts a valid create request', () => {
      const request = {
        fromSerieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        toSerieId: '01a26340-d973-7140-904e-f0732a1e55eb',
        type: 'sequel' as const,
        evidence: 'This is a sequel because...',
      }
      const result = createSerieRelationshipSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('rejects invalid type', () => {
      const request = {
        fromSerieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        toSerieId: '01a26340-d973-7140-904e-f0732a1e55eb',
        type: 'invalid',
        evidence: 'Evidence',
      }
      const result = createSerieRelationshipSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('rejects missing evidence', () => {
      const request = {
        fromSerieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        toSerieId: '01a26340-d973-7140-904e-f0732a1e55eb',
        type: 'prequel' as const,
      }
      const result = createSerieRelationshipSuggestionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })
  })

  describe('createCorrectionRequestSchema', () => {
    it('accepts a valid correction request for serie', () => {
      const request = {
        serieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
        evidence: 'Correction evidence here',
      }
      const result = createCorrectionRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('accepts a valid correction request for chapter', () => {
      const request = {
        chapterId: '01a26340-d973-7140-904e-f0732a1e55e9',
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
        evidence: 'Correction evidence here',
      }
      const result = createCorrectionRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('rejects when neither serieId nor chapterId provided', () => {
      const request = {
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
        evidence: 'Correction evidence here',
      }
      const result = createCorrectionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('rejects when both serieId and chapterId provided', () => {
      const request = {
        serieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        chapterId: '01a26340-d973-7140-904e-f0732a1e55e9',
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
        evidence: 'Correction evidence here',
      }
      const result = createCorrectionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('rejects missing evidence', () => {
      const request = {
        serieId: '01a26340-d973-7140-904e-f0732a1e55e8',
        field: 'title',
        currentValue: 'Old Title',
        proposedValue: 'New Title',
      }
      const result = createCorrectionRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })
  })

  describe('reviewRequestSchema', () => {
    it('accepts approve without reviewReason', () => {
      const request = { status: 'approved' as const }
      const result = reviewRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('accepts reject with reviewReason', () => {
      const request = { status: 'rejected' as const, reviewReason: 'Not sufficient evidence' }
      const result = reviewRequestSchema.safeParse(request)
      expect(result.success).toBe(true)
    })

    it('rejects reject without reviewReason', () => {
      const request = { status: 'rejected' as const }
      const result = reviewRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })

    it('rejects invalid status', () => {
      const request = { status: 'invalid' }
      const result = reviewRequestSchema.safeParse(request)
      expect(result.success).toBe(false)
    })
  })
})
