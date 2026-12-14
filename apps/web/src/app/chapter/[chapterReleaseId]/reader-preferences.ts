import type { PrivateChapterResponse } from '@nyxo/types/http/production'

export const layouts = {
  pages: 'Manga · right to left',
  long_strip: 'Long strip · vertical',
  western: 'Western · left to right',
}

export type ReadingLayout = PrivateChapterResponse['readingLayout']
export type Position = { pageNumber: number; offset: number }
type Positions = Partial<Record<ReadingLayout, Position>>
export type ReaderSettings = {
  theme: 'dark' | 'light' | 'system'
  fit: 'contain' | 'width' | 'height'
  preload: number
  gap: 'none' | 'small' | 'large'
}

export const defaultSettings: ReaderSettings = {
  theme: 'dark',
  fit: 'contain',
  preload: 2,
  gap: 'none',
}

function storageKey(releaseId: string) {
  return `nyxo:reader:${releaseId}`
}

export function getReaderPreferences(releaseId: string, defaultLayout: ReadingLayout) {
  const result = {
    layout: defaultLayout,
    positions: {} as Positions,
    settings: { ...defaultSettings },
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(releaseId)) ?? 'null')
    if (
      saved?.layout === 'pages' ||
      saved?.layout === 'western' ||
      saved?.layout === 'long_strip'
    ) {
      result.layout = saved.layout
    }
    for (const layout of Object.keys(layouts) as ReadingLayout[]) {
      const position = saved?.positions?.[layout]
      if (Number.isSafeInteger(position?.pageNumber) && position.pageNumber > 0) {
        result.positions[layout] = {
          pageNumber: position.pageNumber,
          offset:
            typeof position.offset === 'number' && position.offset >= 0 && position.offset <= 1
              ? position.offset
              : 0,
        }
      }
    }
    const settings = saved?.settings
    if (settings?.theme === 'dark' || settings?.theme === 'light' || settings?.theme === 'system') {
      result.settings.theme = settings.theme
    }
    if (settings?.fit === 'contain' || settings?.fit === 'width' || settings?.fit === 'height') {
      result.settings.fit = settings.fit
    }
    if ([0, 1, 2, 3].includes(settings?.preload)) result.settings.preload = settings.preload
    if (settings?.gap === 'none' || settings?.gap === 'small' || settings?.gap === 'large') {
      result.settings.gap = settings.gap
    }
  } catch {
    // The reader can still open with defaults when local storage is unavailable.
  }
  return result
}

export function saveReaderPreferences(
  releaseId: string,
  layout: ReadingLayout,
  positions: Positions,
  settings: ReaderSettings
) {
  try {
    localStorage.setItem(storageKey(releaseId), JSON.stringify({ layout, positions, settings }))
  } catch {
    // Reading remains available when browser storage is blocked or full.
  }
}
