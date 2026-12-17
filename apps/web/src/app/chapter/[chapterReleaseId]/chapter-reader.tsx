'use client'

import type { PrivateChapterResponse } from '@nyxo/types/http/production'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import Link from 'next/link'
import {
  type CSSProperties,
  type TouchEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  getReaderPreferences,
  layouts,
  type Position,
  type ReaderSettings,
  type ReadingLayout,
  saveReaderPreferences,
} from './reader-preferences'

type ReaderPage = PrivateChapterResponse['pages'][number]

function pageIndex(pages: ReaderPage[], position?: Position) {
  return Math.max(
    0,
    pages.findIndex(({ pageNumber }) => pageNumber === position?.pageNumber)
  )
}

function PageImage({
  page,
  eager,
  retrying,
  retryImages,
}: {
  page: ReaderPage
  eager: boolean
  retrying: boolean
  retryImages: () => void
}) {
  const [failed, setFailed] = useState(false)

  return failed ? (
    <div className="page-error">
      <p>Page {page.pageNumber} could not be displayed.</p>
      <button type="button" onClick={retryImages} disabled={retrying}>
        {retrying ? 'Refreshing images…' : 'Retry image'}
      </button>
    </div>
  ) : (
    // The short-lived S3 URL goes straight to the browser without an image proxy or shared cache.
    // biome-ignore lint/performance/noImgElement: The original page is the reading surface.
    <img
      src={page.url}
      alt={`Page ${page.pageNumber}`}
      width={page.width ?? undefined}
      height={page.height ?? undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

export function ChapterReader({
  chapter,
  initialPageNumber,
  imageVersion,
  retrying,
  retryImages,
  retryFailed,
}: {
  chapter: PrivateChapterResponse
  initialPageNumber: number | undefined
  imageVersion: number
  retrying: boolean
  retryImages: () => void
  retryFailed: boolean
}) {
  const { pages, publication } = chapter
  const releaseId = publication.chapterReleaseId
  const [initial] = useState(() => getReaderPreferences(releaseId, chapter.readingLayout))
  const [layout, setLayout] = useState(initial.layout)
  const [settings, setSettings] = useState(initial.settings)
  const positions = useRef(initial.positions)
  const restoreOffset = useRef<number | null>(
    initialPageNumber ? 0 : (initial.positions[layout]?.offset ?? 0)
  )
  const [index, setIndex] = useState(() =>
    pageIndex(
      pages,
      initialPageNumber ? { pageNumber: initialPageNumber, offset: 0 } : initial.positions[layout]
    )
  )
  const visibleIndex = Math.min(index, pages.length - 1)
  const currentPage = pages[visibleIndex]
  const viewport = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const settingsButton = useRef<HTMLButtonElement>(null)
  const gesture = useRef<{ x: number; y: number } | null>(null)
  const isStrip = layout === 'long_strip'
  const isManga = layout === 'pages'

  const savePosition = useCallback(
    (page: ReaderPage, offset: number) => {
      positions.current[layout] = { pageNumber: page.pageNumber, offset }
      saveReaderPreferences(releaseId, layout, positions.current, settings)
    },
    [layout, releaseId, settings]
  )

  useLayoutEffect(() => {
    if (!isStrip || !viewport.current || !strip.current || restoreOffset.current === null) return
    const page = strip.current.children[visibleIndex] as HTMLElement | undefined
    if (page)
      viewport.current.scrollTop = page.offsetTop + restoreOffset.current * page.offsetHeight
    restoreOffset.current = null
  }, [isStrip, visibleIndex])

  useEffect(() => {
    const path = `/chapter/${releaseId}`
    const url = isStrip || !currentPage ? path : `${path}/${currentPage.pageNumber}`
    if (window.location.pathname !== url) window.history.replaceState(null, '', url)
    if (currentPage && !isStrip) savePosition(currentPage, 0)
    else saveReaderPreferences(releaseId, layout, positions.current, settings)
  }, [currentPage, isStrip, layout, releaseId, savePosition, settings])

  function changeLayout(next: ReadingLayout) {
    const saved = positions.current[next]
    restoreOffset.current = saved?.offset ?? 0
    setIndex(saved ? pageIndex(pages, saved) : Math.max(visibleIndex, 0))
    setLayout(next)
  }

  const moveTo = useCallback(
    (target: number) => {
      const next = Math.min(Math.max(target, 0), pages.length - 1)
      const page = pages[next]
      if (!page) return
      if (isStrip) {
        const image = strip.current?.children[next] as HTMLElement | undefined
        if (image && viewport.current) viewport.current.scrollTop = image.offsetTop
      } else if (viewport.current) {
        viewport.current.scrollTop = 0
        viewport.current.scrollLeft = 0
      }
      setIndex(next)
      savePosition(page, 0)
    },
    [isStrip, pages, savePosition]
  )

  function trackScroll() {
    const scroller = viewport.current
    const images = strip.current?.children
    if (!isStrip || !scroller || !images?.length) return
    const y = scroller.scrollTop
    const atBottom = y > 0 && y + scroller.clientHeight >= scroller.scrollHeight - 1
    let first = 0
    let last = images.length - 1
    while (first < last) {
      const middle = Math.floor((first + last + 1) / 2)
      const image = images[middle] as HTMLElement
      if (image.offsetTop <= y + 1) first = middle
      else last = middle - 1
    }
    const page = pages[first]
    if (!page) return
    const image = images[first] as HTMLElement
    const offset = Math.min(1, Math.max(0, (y - image.offsetTop) / image.offsetHeight))
    setIndex(atBottom ? images.length - 1 : first)
    savePosition(page, offset)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        dialog.current?.open ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input, select, textarea, button, a, [contenteditable]'))
      )
        return

      if (!isStrip && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault()
        const advance = event.key === (isManga ? 'ArrowLeft' : 'ArrowRight')
        moveTo(visibleIndex + (advance ? 1 : -1))
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        moveTo(event.key === 'Home' ? 0 : pages.length - 1)
      } else if (
        isStrip &&
        ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(event.key)
      ) {
        event.preventDefault()
        const direction = ['ArrowUp', 'PageUp'].includes(event.key) ? -1 : 1
        const distance = event.key.startsWith('Arrow')
          ? 48
          : (viewport.current?.clientHeight ?? 0) * 0.85
        viewport.current?.scrollBy(0, direction * distance)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isManga, isStrip, moveTo, pages.length, visibleIndex])

  function startTouch(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0]
    gesture.current =
      !isStrip && touch && event.touches.length === 1 && event.target instanceof HTMLImageElement
        ? { x: touch.clientX, y: touch.clientY }
        : null
  }

  function endTouch(event: TouchEvent<HTMLElement>) {
    const start = gesture.current
    gesture.current = null
    const touch = event.changedTouches[0]
    if (!start || event.touches.length || !touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      moveTo(visibleIndex + ((isManga ? dx > 0 : dx < 0) ? 1 : -1))
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const area = event.currentTarget.getBoundingClientRect()
      const side = (touch.clientX - area.left) / area.width
      if (side < 0.22 || side > 0.78)
        moveTo(visibleIndex + ((isManga ? side < 0.22 : side > 0.78) ? 1 : -1))
    }
  }

  const title = chapter.chapter.title
    ? `Chapter ${chapter.chapter.number} · ${chapter.chapter.title}`
    : `Chapter ${chapter.chapter.number}`
  const selectedPages = isStrip ? pages : currentPage ? [currentPage] : []

  return (
    <main
      className="reader"
      data-theme={settings.theme}
      data-layout={layout}
      data-fit={settings.fit}
      data-gap={settings.gap}
    >
      <header className="reader-header">
        <Link href="/releases" className="icon-button" aria-label="Back to published releases">
          <ArrowLeft aria-hidden="true" size={20} />
        </Link>
        <div className="chapter-heading">
          <p className="eyebrow">
            <LockKeyhole aria-hidden="true" size={12} /> {chapter.chapter.serieTitle}
          </p>
          <h1>{title}</h1>
        </div>
        <span className="reader-mode">{chapter.isFullColor ? 'Full color' : 'Monochrome'}</span>
        <button
          ref={settingsButton}
          type="button"
          className="icon-button"
          aria-label="Reader settings"
          onClick={() => dialog.current?.showModal()}
        >
          <SlidersHorizontal aria-hidden="true" size={20} />
        </button>
      </header>
      {retryFailed && (
        <p role="alert" className="reader-error">
          Could not refresh the image links. Try again.
        </p>
      )}
      <section
        className="reading-viewport"
        ref={viewport}
        onScroll={trackScroll}
        onTouchStart={startTouch}
        onTouchEnd={endTouch}
        onTouchCancel={() => {
          gesture.current = null
        }}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users can focus the scrollable reading surface.
        tabIndex={0}
        aria-label="Chapter pages"
      >
        {selectedPages.length ? (
          <div className="reading-pages" ref={strip}>
            {selectedPages.map((page, position) => (
              <figure
                key={page.id}
                style={
                  { '--page-ratio': `${page.width ?? 2} / ${page.height ?? 3}` } as CSSProperties
                }
              >
                <PageImage
                  key={`${page.url}:${imageVersion}`}
                  page={page}
                  eager={!isStrip || Math.abs(position - visibleIndex) <= settings.preload}
                  retrying={retrying}
                  retryImages={retryImages}
                />
              </figure>
            ))}
          </div>
        ) : (
          <p className="reader-empty">This publication has no final pages yet.</p>
        )}
        {!isStrip &&
          pages
            .slice(visibleIndex + 1, visibleIndex + 1 + settings.preload)
            .map((page) => (
              <link
                key={page.url}
                rel="preload"
                as="image"
                href={page.url}
                referrerPolicy="no-referrer"
              />
            ))}
      </section>
      <footer className="reader-controls">
        <progress
          aria-label="Reading progress"
          max={Math.max(1, pages.length)}
          value={visibleIndex + 1}
        />
        <div className="reader-controls-row">
          <label className="layout-field" htmlFor="layout-switcher">
            <span className="sr-only">Reading layout</span>
            <select
              id="layout-switcher"
              value={layout}
              onChange={(event) => changeLayout(event.currentTarget.value as ReadingLayout)}
              aria-label="Reading layout"
            >
              {Object.entries(layouts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {currentPage && (
            <nav className="page-controls" aria-label="Page navigation">
              <button
                type="button"
                className="icon-button"
                aria-label={isManga ? 'Next page' : 'Previous page'}
                onClick={() => moveTo(visibleIndex + (isManga ? 1 : -1))}
                disabled={isManga ? visibleIndex === pages.length - 1 : visibleIndex === 0}
              >
                <ChevronLeft aria-hidden="true" size={20} />
              </button>
              <select
                aria-label="Jump to page"
                value={visibleIndex}
                onChange={(event) => moveTo(Number(event.currentTarget.value))}
              >
                {pages.map((page, index) => (
                  <option value={index} key={page.id}>
                    Page {page.pageNumber}
                  </option>
                ))}
              </select>
              <span className="page-count muted" aria-hidden="true">
                {visibleIndex + 1} / {pages.length}
              </span>
              <button
                type="button"
                className="icon-button"
                aria-label={isManga ? 'Previous page' : 'Next page'}
                onClick={() => moveTo(visibleIndex + (isManga ? -1 : 1))}
                disabled={isManga ? visibleIndex === 0 : visibleIndex === pages.length - 1}
              >
                <ChevronRight aria-hidden="true" size={20} />
              </button>
            </nav>
          )}
        </div>
      </footer>
      <dialog
        ref={dialog}
        className="reader-settings"
        aria-labelledby="settings-heading"
        onClose={() => settingsButton.current?.focus()}
      >
        <header>
          <h2 id="settings-heading">Reader settings</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close reader settings"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>
        <label htmlFor="setting-theme">
          <span>Theme</span>
          <select
            id="setting-theme"
            value={settings.theme}
            onChange={(event) =>
              setSettings({
                ...settings,
                theme: event.currentTarget.value as ReaderSettings['theme'],
              })
            }
            aria-label="Theme"
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </label>
        <label htmlFor="setting-fit">
          <span>Page fit</span>
          <select
            id="setting-fit"
            value={settings.fit}
            onChange={(event) =>
              setSettings({ ...settings, fit: event.currentTarget.value as ReaderSettings['fit'] })
            }
            aria-label="Page fit"
          >
            <option value="contain">Whole page</option>
            <option value="width">Fit width</option>
            <option value="height">Fit height</option>
          </select>
        </label>
        <label htmlFor="setting-preload">
          <span>Preload pages</span>
          <select
            id="setting-preload"
            value={settings.preload}
            onChange={(event) =>
              setSettings({ ...settings, preload: Number(event.currentTarget.value) })
            }
            aria-label="Preload pages"
          >
            {[0, 1, 2, 3].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="setting-gap">
          <span>Long strip gap</span>
          <select
            id="setting-gap"
            value={settings.gap}
            onChange={(event) =>
              setSettings({ ...settings, gap: event.currentTarget.value as ReaderSettings['gap'] })
            }
            aria-label="Long strip gap"
          >
            <option value="none">None</option>
            <option value="small">Small</option>
            <option value="large">Large</option>
          </select>
        </label>
      </dialog>
    </main>
  )
}
