import { privateChapterParamsSchema } from '@nyxo/types/http/production'
import { notFound } from 'next/navigation'
import { parsePageNumber } from '../../../../lib/reader-url'
import { PrivateChapter } from '../private-chapter'

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ chapterReleaseId: string; page?: string[] }>
}) {
  const { chapterReleaseId, page } = await params
  const pageNumber = parsePageNumber(page?.[0])
  if (
    !privateChapterParamsSchema.safeParse({ chapterReleaseId }).success ||
    (page && (page.length !== 1 || pageNumber === undefined))
  ) {
    notFound()
  }
  return (
    <PrivateChapter key={chapterReleaseId} releaseId={chapterReleaseId} pageNumber={pageNumber} />
  )
}
