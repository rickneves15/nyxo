import { z } from 'zod'

const catalogChapterSchema = z.object({
  id: z.uuid(),
  number: z.string(),
  title: z.string().nullable(),
  language: z.string(),
  pageCount: z.int().positive().nullable(),
  serie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
})

export const catalogChaptersResponseSchema = z.object({
  data: z.array(catalogChapterSchema),
})

export type CatalogChaptersResponse = z.infer<typeof catalogChaptersResponseSchema>
