export function canEditReleaseAssets(status: string): boolean {
  return status === 'draft' || status === 'in_progress' || status === 'in_review'
}
