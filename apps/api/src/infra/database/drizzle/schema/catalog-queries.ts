import { asc } from 'drizzle-orm'
import { chapters } from './catalog'

export const chapterOrderBy = () => [asc(chapters.sortOrder), asc(chapters.id)]
