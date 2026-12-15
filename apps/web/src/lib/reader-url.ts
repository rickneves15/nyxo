import { privateChapterParamsSchema } from '@nyxo/types/http/production'

export function parsePageNumber(value?: string) {
  const pageNumber = Number(value)
  return value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(pageNumber)
    ? pageNumber
    : undefined
}

export function readerReturnPath(next: string | string[] | undefined) {
  if (next === '/board') return next
  if (typeof next !== 'string') return '/releases'
  const [, route, chapterReleaseId, page, ...extra] = next.split('/')
  if (
    !next.startsWith('/') ||
    route !== 'chapter' ||
    extra.length ||
    !privateChapterParamsSchema.safeParse({ chapterReleaseId }).success ||
    (page !== undefined && !parsePageNumber(page))
  ) {
    return '/releases'
  }
  return next
}
