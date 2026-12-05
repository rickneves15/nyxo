"use client";

import {
  ArrowLeft, ArrowRight, Check, ChevronRight, ClipboardCheck, CornerUpLeft,
  FlaskConical, MessageSquarePlus, Minus, Plus, RotateCcw, X,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { flushSync } from "react-dom";
import { demoImage, PAGE_COUNT, pageLabel } from "../asset-grid/demo-assets";

const PAGES = Array.from({ length: PAGE_COUNT }, (_, index) => {
  const number = index + 1;
  return { number, image: demoImage(number, "final") };
});
const MIN_REASON = 20;

type Point = { x: number; y: number };
type Note = { page: number; body: string; point?: Point };
type Decision = "approve" | "return";
type Outcome = { decision: Decision; reason: string };
type DialogContent =
  | { kind: "note"; point?: Point }
  | { kind: "decision"; decision: Decision };

export function QaReview() {
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState<number[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<number>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [zoomed, setZoomed] = useState(false);
  const [dialogContent, setDialogContent] = useState<DialogContent>();
  const [text, setText] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const pageNotes = notes.map((note, index) => ({ ...note, index })).filter((note) => note.page === page);
  const isChecked = checked.includes(page);

  function goToPage(next: number) {
    setPage(next);
    setActiveNote(undefined);
    canvas.current?.scrollTo(0, 0);
  }

  function openDialog(content: DialogContent) {
    flushSync(() => {
      setDialogContent(content);
      setText("");
    });
    dialog.current?.showModal();
    dialogTitle.current?.focus();
  }

  function addMarker(event: MouseEvent<HTMLButtonElement>) {
    if (outcome) return;
    // Keyboard activation adds a page-level note instead of inventing coordinates.
    if (event.detail === 0) {
      openDialog({ kind: "note" });
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    openDialog({ kind: "note", point: {
      x: Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100)),
      y: Math.max(0, Math.min(100, (event.clientY - bounds.top) / bounds.height * 100)),
    } });
  }

  function toggleChecked() {
    setChecked((previous) => isChecked ? previous.filter((number) => number !== page) : [...previous, page]);
    setAnnouncement(`Page ${pageLabel(page)} ${isChecked ? "unmarked" : "marked as checked"}.`);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialogContent || outcome) return;
    const body = text.trim();
    if (dialogContent.kind === "note") {
      if (!body) return;
      setNotes((previous) => [...previous, { page, body, point: dialogContent.point }]);
      setActiveNote(notes.length);
      setAnnouncement(`Note ${notes.length + 1} added to page ${pageLabel(page)}.`);
    } else {
      if (dialogContent.decision === "return" && body.length < MIN_REASON) return;
      setOutcome({ decision: dialogContent.decision, reason: body });
    }
    dialog.current?.close();
    if (dialogContent.kind === "decision") status.current?.focus();
  }

  function reset() {
    goToPage(1);
    setChecked([]);
    setNotes([]);
    setOutcome(undefined);
    setZoomed(false);
    setAnnouncement("Demo review reset.");
    status.current?.focus();
  }

  const returning = dialogContent?.kind === "decision" && dialogContent.decision === "return";
  const title = dialogContent?.kind === "note" ? `Add note to page ${pageLabel(page)}` :
    returning ? "Return this release?" : "Approve this release?";
  const canSubmit = dialogContent?.kind === "note" ? text.trim().length > 0 :
    !returning || text.trim().length >= MIN_REASON;

  return <main className="workspace qa-workspace">
    <header className="topbar">
      <div className="brand" aria-label="NYXO"><span className="brand-mark" aria-hidden="true"><i /><i /></span> NYXO</div>
      <span className="breadcrumb"><Link href="/prototype/asset-grid">Assets</Link><ChevronRight size={13} aria-hidden="true" />
        <strong>QA review</strong></span>
      <span className="prototype-chip"><FlaskConical size={14} aria-hidden="true" /> J4 prototype</span>
    </header>
    <div className="workspace-body">
      <div className="masthead">
        <div className="heading-copy">
          <p className="chapter-label"><span /> Night Signal / Chapter 03</p>
          <h1>QA review<span>.</span></h1>
          <p>Inspect the final artwork and leave clear instructions for corrections.</p>
        </div>
        <div className="chapter-stats" aria-label="Review progress">
          <div><strong>{checked.length}/{PAGE_COUNT}</strong><span>Pages checked</span></div>
          <div><strong>{notes.length}</strong><span>Review notes</span></div>
        </div>
      </div>
      <section className={`qa-decision ${outcome?.decision ?? ""}`} ref={status} tabIndex={-1} aria-label="Release decision">
        <div className="qa-decision-copy" aria-live="polite">
          <span className="qa-status-icon"><ClipboardCheck size={21} aria-hidden="true" /></span>
          <div>
            <h2>{outcome?.decision === "approve" ? "Approved for publication" :
              outcome?.decision === "return" ? "Returned for corrections" : "Awaiting QA decision"}</h2>
            <p>{outcome?.decision === "approve" ? "Publication is now available in the simulated workflow." :
              outcome?.decision === "return" ? "Production work needs to be reopened. Publication stays locked." :
              "Publication stays locked until the release is approved."}</p>
            {outcome?.reason ? <p className="qa-outcome-reason">{outcome.reason}</p> : null}
          </div>
        </div>
        <div className="qa-actions">
          {outcome ? <button className="button secondary" type="button" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Reset demo</button> : <>
            <button className="button secondary" type="button" onClick={() => openDialog({ kind: "decision", decision: "return" })}>
              <CornerUpLeft size={16} aria-hidden="true" /> Request corrections
            </button>
            <button className="button primary" type="button" onClick={() => openDialog({ kind: "decision", decision: "approve" })}>
              <Check size={17} aria-hidden="true" /> Approve release
            </button>
          </>}
        </div>
      </section>
      <div className="qa-layout">
        <section className="panel qa-reader" aria-labelledby="qa-reader-heading">
          <div className="panel-heading qa-reader-heading">
            <div><h2 id="qa-reader-heading">Page {pageLabel(page)} <small>/ {pageLabel(PAGE_COUNT)}</small></h2>
              <p>Final artwork</p></div>
            <div className="qa-actions">
              <button className="icon-button" type="button" aria-label="Previous page" disabled={page === 1} onClick={() => goToPage(page - 1)}>
                <ArrowLeft size={17} aria-hidden="true" />
              </button>
              <button className="icon-button" type="button" aria-label="Next page" disabled={page === PAGE_COUNT} onClick={() => goToPage(page + 1)}>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button className="icon-button" type="button" aria-label={zoomed ? "Zoom out" : "Zoom in"}
                onClick={() => setZoomed(!zoomed)}>{zoomed ? <Minus size={17} /> : <Plus size={17} />}</button>
            </div>
          </div>
          <div className="qa-canvas" ref={canvas} data-zoomed={zoomed}>
            <div className="qa-artwork">
              {outcome ? <img src={PAGES[page - 1].image} alt={`Final artwork for page ${pageLabel(page)}`} /> :
                <button className="qa-artwork-button" type="button" aria-label={`Add a note to page ${pageLabel(page)} by selecting the artwork`}
                  onClick={addMarker}><img src={PAGES[page - 1].image} alt={`Final artwork for page ${pageLabel(page)}`} /></button>}
              {pageNotes.filter((note) => note.point).map((note) => (
                <button className="qa-marker" key={note.index} type="button" aria-pressed={note.index === activeNote}
                  aria-label={`Select note ${note.index + 1}`} style={{ left: `${note.point!.x}%`, top: `${note.point!.y}%` }}
                  onClick={() => setActiveNote(note.index)}>{note.index + 1}</button>
              ))}
            </div>
          </div>
          <div className="qa-page-strip" role="group" aria-label="Chapter pages">
            {PAGES.map(({ number, image }) => {
              const hasNotes = notes.some((note) => note.page === number);
              const wasChecked = checked.includes(number);
              return <button className="qa-thumb" key={number} type="button" aria-pressed={page === number}
                aria-label={`Page ${pageLabel(number)}${wasChecked ? ", checked" : ""}${hasNotes ? ", with notes" : ""}`}
                onClick={() => goToPage(number)}>
                <img src={image} alt="" width={45} height={60} />
                <span>{pageLabel(number)}{hasNotes ? <i aria-hidden="true" /> : null}{wasChecked ? <Check size={13} aria-hidden="true" /> : null}</span>
              </button>;
            })}
          </div>
        </section>
        <aside className="stack" aria-label="Page feedback">
          <section className="panel" aria-labelledby="qa-notes-heading">
            <div className="panel-heading"><div><h2 id="qa-notes-heading">Page notes</h2><p>Feedback for page {pageLabel(page)}.</p></div>
              <span className="count">{pageNotes.length}</span></div>
            {pageNotes.length ? <ul className="qa-notes">{pageNotes.map((note) => (
              <li key={note.index}><button type="button" className="qa-note" aria-pressed={note.index === activeNote}
                onClick={() => setActiveNote(note.index)}>
                <span className="qa-note-number">{note.index + 1}</span>
                <span><small>{note.point ? "On the artwork" : "Whole page"}</small>{note.body}</span>
              </button></li>
            ))}</ul> : <p className="qa-empty">No notes on this page.</p>}
            {outcome ? null : <div className="qa-note-actions">
              <button className="button secondary" type="button" onClick={() => openDialog({ kind: "note" })}>
                <MessageSquarePlus size={16} aria-hidden="true" /> Add page note
              </button>
              <p>Click on the artwork to pin a note to a specific spot.</p>
            </div>}
          </section>
          <section className="panel" aria-labelledby="qa-check-heading">
            <div className="panel-heading"><div><h2 id="qa-check-heading">Inspection</h2>
              <p>{isChecked ? "This page is marked as checked." : "Check lettering, legibility, and stray edits."}</p></div></div>
            {outcome ? null : <div className="qa-note-actions">
              <button className="button secondary" type="button" aria-pressed={isChecked} onClick={toggleChecked}>
                <Check size={16} aria-hidden="true" /> Mark page checked
              </button>
            </div>}
          </section>
        </aside>
      </div>
      <p className="workspace-note"><span /> Demo only. Review decisions and notes reset when you reload.</p>
      <p className="sr-only" role="status">{announcement}</p>
    </div>
    <dialog className="preview-dialog qa-dialog" ref={dialog} aria-labelledby="qa-dialog-heading">
      <form onSubmit={submit}>
        <div className="preview-heading">
          <h2 id="qa-dialog-heading" tabIndex={-1} ref={dialogTitle}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </div>
        <div className="qa-form-body">
          <p>{dialogContent?.kind === "note" ? (dialogContent.point ? "This note will be pinned to the selected spot." : "This note applies to the whole page.") :
            returning ? "Production work needs to be reopened. Include a reason so the next pass is clear." :
            `Approval makes publication available. ${checked.length} of ${PAGE_COUNT} pages marked as checked.`}</p>
          <label htmlFor="qa-comment">{dialogContent?.kind === "note" ? "Page note" : returning ? "Reason for return" : "Review summary (optional)"}</label>
          <textarea id="qa-comment" rows={4} value={text} onChange={(event) => setText(event.target.value)}
            aria-describedby={returning ? "qa-reason-length" : undefined} />
          {returning ? <p id="qa-reason-length">{text.trim().length} / {MIN_REASON} minimum characters</p> : null}
        </div>
        <div className="qa-form-actions">
          <button type="button" className="button secondary" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className={`button ${returning ? "qa-return" : "primary"}`} disabled={!canSubmit}>
            {dialogContent?.kind === "note" ? "Save note" : returning ? "Return for corrections" : "Confirm approval"}
          </button>
        </div>
      </form>
    </dialog>
  </main>;
}
