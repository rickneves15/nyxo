import { releaseIdParamsSchema } from '@nyxo/types/http/production'
import { notFound } from 'next/navigation'
import { ReleaseDetail } from './release-detail'

export default async function ReleasePage({ params }: { params: Promise<{ releaseId: string }> }) {
  const { releaseId } = await params
  if (!releaseIdParamsSchema.safeParse({ id: releaseId }).success) notFound()
  return <ReleaseDetail key={releaseId} releaseId={releaseId} />
}
