"use client";

// Three layouts for the same throwaway upload flow: contact sheet, pipeline, and intake desk.
import {
  ArrowDownToLine, Check, ChevronRight, CircleAlert, FlaskConical,
  ImageIcon, LayoutGrid, List, PanelTop, Plus, UploadCloud, X, ZoomIn,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";
import {
  assetKey, demoFile, IMAGE_TYPES, MAX_BYTES, MIN_SIDE, PAGE_COUNT, pageLabel,
  SEED_ASSETS, STAGES, stageLabel,
} from "./demo-assets";
import type { Asset, AssetMap, Destination, Stage } from "./demo-assets";

const VARIANTS = [
  { id: "sheet", Icon: LayoutGrid, description: "Check artwork at a glance." },
  { id: "pipeline", Icon: List, description: "Find missing stages by page." },
  { id: "intake", Icon: PanelTop, description: "Work through a batch of uploads." },
] as const;
type Variant = (typeof VARIANTS)[number]["id"];
type Status = "ready" | "sending" | "confirmed" | "failed" | "invalid";
type Job = {
  id: string;
  name: string;
  target: Destination;
  status: Status;
  progress: number;
  asset?: Asset;
  reason?: string;
};

const PAGES = Array.from({ length: PAGE_COUNT }, (_, index) => index + 1);
const INITIAL_TARGET: Destination = { stage: "cleaned", page: 6 };
const STATUS_LABEL: Record<Status, string> = {
  ready: "Ready", sending: "Sending", confirmed: "Confirmed", failed: "Try again", invalid: "Rejected",
};

function assetDetails(asset: Asset) {
  const size = asset.bytes === undefined ? "Demo asset" : `${(asset.bytes / 1_000_000).toFixed(2)} MB`;
  return `${asset.width} × ${asset.height} px · ${size}`;
}

function DestinationLabel({ target }: { target: Destination }) {
  return <>Page {pageLabel(target.page)} / {stageLabel(target.stage)}</>;
}

function Tile({ asset, target, selected, onSelect }: {
  asset?: Asset; target: Destination; selected: boolean; onSelect: () => void;
}) {
  return (
    <button className="tile" type="button" onClick={onSelect} aria-pressed={selected}
      aria-label={`Page ${pageLabel(target.page)}, ${stageLabel(target.stage)}: ${asset ? "available" : "missing"}`}>
      <span className="tile-art">
        {asset ? <img alt="" src={asset.url} loading="lazy" /> : <span className="tile-empty"><Plus size={20} /> Empty slot</span>}
      </span>
      <span className="tile-caption"><span>Page {pageLabel(target.page)}</span>
        {asset ? <Check size={14} aria-hidden="true" /> : <span className="empty-dot" aria-hidden="true" />}
      </span>
    </button>
  );
}

function Queue({ jobs, busy, onSend, onRemove, onPreview }: {
  jobs: Job[];
  busy: boolean;
  onSend: (id?: string) => void;
  onRemove: (id: string) => void;
  onPreview: (asset: Asset, target: Destination) => void;
}) {
  const readyCount = jobs.filter((job) => job.status === "ready").length;
  return (
    <section className="queue panel" aria-labelledby="queue-heading">
      <div className="panel-heading">
        <div><h2 id="queue-heading">Upload queue</h2><p>Confirm files before they enter the chapter.</p></div>
        <span className="count">{jobs.length}</span>
      </div>
      {jobs.length === 0 ? <p className="queue-empty">No files queued. Drop images or load the demo files to try a batch.</p> :
        <ul className="job-list">
          {jobs.map((job) => (
            <li className="job" key={job.id}>
              <span className={`job-icon ${job.status}`} aria-hidden="true">
                {job.status === "confirmed" ? <Check size={17} /> : job.status === "failed" || job.status === "invalid"
                  ? <CircleAlert size={17} /> : <ImageIcon size={17} />}
              </span>
              <div className="job-copy">
                <strong>{job.name}</strong>
                <span><DestinationLabel target={job.target} /></span>
                {job.reason ? <span className="error-text">{job.reason}</span> : null}
                {job.status === "sending" ? <progress value={job.progress} max="100" aria-label={`Uploading ${job.name}`} /> : null}
              </div>
              <span className={`job-status ${job.status}`}>{job.status === "sending" ? `${job.progress}%` : STATUS_LABEL[job.status]}</span>
              {job.asset && job.status !== "sending" ? <button type="button" className="icon-button quiet"
                aria-label={`Preview ${job.name}`} onClick={() => onPreview(job.asset!, job.target)}><ZoomIn size={16} />
              </button> : null}
              {job.status === "failed" ? <button className="button small secondary" type="button" disabled={busy}
                onClick={() => onSend(job.id)}>Retry</button> : null}
              {job.status !== "sending" && job.status !== "confirmed" ?
                <button className="icon-button quiet" aria-label={`Remove ${job.name}`} type="button" onClick={() => onRemove(job.id)}>
                  <X size={15} />
                </button> : null}
            </li>
          ))}
        </ul>}
      {jobs.length > 0 ? <div className="queue-footer"><button className="button primary" type="button"
        disabled={busy || readyCount === 0} onClick={() => onSend()}>
        <UploadCloud size={17} /> {busy ? "Working…" : `Send ${readyCount} ${readyCount === 1 ? "file" : "files"}`}
      </button></div> : null}
    </section>
  );
}

function PreviewDialog({ dialog, asset, target }: {
  dialog: React.RefObject<HTMLDialogElement | null>; asset?: Asset; target: Destination;
}) {
  return (
    <dialog className="preview-dialog" ref={dialog} aria-labelledby="preview-title"
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="preview-body">
        <div className="preview-heading">
          <div><h2 id="preview-title"><DestinationLabel target={target} /></h2>
            {asset ? <p>{asset.name} · {assetDetails(asset)}</p> : null}
          </div>
          <button type="button" className="icon-button" aria-label="Close preview" onClick={() => dialog.current?.close()} autoFocus>
            <X size={18} />
          </button>
        </div>
        {asset ? <img src={asset.url} alt={`Artwork: page ${pageLabel(target.page)}, ${stageLabel(target.stage)}`} /> : null}
      </div>
    </dialog>
  );
}

export function AssetGrid({ initialVariant }: { initialVariant?: string | string[] }) {
  const [variant, setVariant] = useState<Variant>(VARIANTS.find((option) => option.id === initialVariant)?.id ?? "sheet");
  const [assets, setAssets] = useState<AssetMap>(SEED_ASSETS);
  const [target, setTarget] = useState<Destination>(INITIAL_TARGET);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [preview, setPreview] = useState<{ asset: Asset; target: Destination } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const preparingFiles = useRef(false);
  const uploadTimer = useRef<number | null>(null);
  const objectUrls = useRef(new Set<string>());
  const mount = useRef(false);

  useEffect(() => {
    mount.current = true;
    const urls = objectUrls.current;
    return () => {
      mount.current = false;
      if (uploadTimer.current !== null) window.clearInterval(uploadTimer.current);
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  function changeView(next: Variant) {
    const url = new URL(location.href);
    url.searchParams.set("variant", next);
    window.history.replaceState(null, "", url);
    setVariant(next);
  }

  const selectedAsset = assets[assetKey(target)];
  const activeVariant = VARIANTS.find((option) => option.id === variant)!;
  const finalCount = PAGES.filter((page) => assets[assetKey({ page, stage: "final" })]).length;
  const total = Object.keys(assets).length;
  const busy = preparing || sending;

  async function queueFiles(load: () => File[] | Promise<File[]>) {
    if (preparingFiles.current || uploadTimer.current !== null) return;
    preparingFiles.current = true;
    setPreparing(true);
    const reserved = new Set(jobs.filter((job) => job.status === "ready" || job.status === "failed")
      .map((job) => assetKey(job.target)));
    try {
      const files = await load();
      const batch: Job[] = [];
      for (const [index, file] of files.entries()) {
        const destination = { ...target, page: target.page + index };
        const job: Job = { id: crypto.randomUUID(), name: file.name, target: destination, status: "invalid", progress: 0 };
        batch.push(job);
        if (destination.page > PAGE_COUNT) job.reason = "This release ends at page 08. Choose an earlier starting page.";
        else if (reserved.has(assetKey(destination))) job.reason = "A file is already queued for this page and stage.";
        else if (!IMAGE_TYPES.includes(file.type)) job.reason = "Choose a JPG, PNG, or WebP image.";
        else if (file.size > MAX_BYTES) job.reason = "This file exceeds 50 MB.";
        else {
          try {
            const bitmap = await createImageBitmap(file);
            const { width, height } = bitmap;
            bitmap.close();
            if (Math.min(width, height) < MIN_SIDE) {
              job.reason = `${width} × ${height} px. The short side must be at least ${MIN_SIDE} px.`;
            } else if (mount.current) {
              const url = URL.createObjectURL(file);
              objectUrls.current.add(url);
              job.asset = { name: file.name, url, width, height, bytes: file.size };
              job.status = "ready";
              reserved.add(assetKey(destination));
            }
          } catch {
            job.reason = "This image could not be read. Try another file.";
          }
        }
      }
      if (mount.current) {
        setJobs((previous) => [...previous, ...batch]);
        const accepted = batch.filter((job) => job.status === "ready").length;
        setAnnouncement(`${accepted} ready. ${batch.length - accepted} rejected.`);
      }
    } catch {
      setAnnouncement("Demo images could not be prepared. Choose local files to continue.");
    } finally {
      preparingFiles.current = false;
      if (mount.current) setPreparing(false);
    }
  }

  function sendFiles(retryId?: string) {
    if (preparingFiles.current || uploadTimer.current !== null) return;
    const batch = jobs.filter((job) => retryId ? retryId === job.id && job.status === "failed" : job.status === "ready");
    if (batch.length === 0) return;
    const ids = new Set(batch.map((job) => job.id));
    const failedId = simulateFailure ? batch[0].id : null;
    if (simulateFailure) setSimulateFailure(false);
    const progressSteps = [8, 26, 51, 76, 94, 100];
    let step = 0;
    setSending(true);
    setAnnouncement(`Sending ${batch.length} simulated uploads.`);
    setJobs((previous) => previous.map((job) => ids.has(job.id)
      ? { ...job, status: "sending", progress: 0, reason: undefined } : job));

    uploadTimer.current = window.setInterval(() => {
      const progress = progressSteps[step++];
      if (progress < 100) {
        setJobs((previous) => previous.map((job) => ids.has(job.id) ? { ...job, progress } : job));
        return;
      }
      window.clearInterval(uploadTimer.current!);
      uploadTimer.current = null;
      const confirmed = batch.filter((job) => job.id !== failedId);
      setAssets((previous) => ({
        ...previous, ...Object.fromEntries(confirmed.map((job) => [assetKey(job.target), job.asset!])),
      }));
      setJobs((previous) => previous.map((job) => ids.has(job.id) ? {
        ...job, progress: 100, status: job.id === failedId ? "failed" : "confirmed",
        reason: job.id === failedId ? "Confirmation failed. Try again without selecting the file again." : undefined,
      } : job));
      setSending(false);
      setAnnouncement(`${confirmed.length} confirmed.${failedId ? " One file needs a retry." : ""}`);
    }, 150);
  }

  function removeJob(id: string) {
    const job = jobs.find((item) => item.id === id);
    if (!job || job.status === "sending" || job.status === "confirmed") return;
    if (job.asset && objectUrls.current.delete(job.asset.url)) URL.revokeObjectURL(job.asset.url);
    setJobs((previous) => previous.filter((item) => item.id !== id));
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    const dropped = Array.from(event.dataTransfer.files);
    if (dropped.length) void queueFiles(() => dropped);
  }

  function openPreview(asset: Asset, destination: Destination) {
    setPreview({ asset, target: destination });
    dialog.current?.showModal();
  }

  const chooser = (
    <section className={`intake panel${dragging ? " dragging" : ""}`} aria-labelledby="intake-heading"
      onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
      onDragLeave={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={onDrop}>
      <div className="panel-heading">
        <div><h2 id="intake-heading">Add files</h2><p>Files are assigned in order, starting at the selected page.</p></div>
        <ArrowDownToLine className="intake-mark" size={23} aria-hidden="true" />
      </div>
      <div className="fields">
        <label>Start at page<select value={target.page} onChange={(event) => setTarget({ ...target, page: Number(event.target.value) })}>
          {PAGES.map((page) => <option key={page} value={page}>Page {pageLabel(page)}</option>)}
        </select></label>
        <label>Asset type<select value={target.stage} onChange={(event) => setTarget({ ...target, stage: event.target.value as Stage })}>
          {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
        </select></label>
      </div>
      <div className="drop-area">
        <UploadCloud size={24} aria-hidden="true" />
        <strong>Drop chapter images here</strong>
        <p>JPG, PNG or WebP, up to 50 MB each. Short side at least {MIN_SIDE} px.</p>
        <button className="button primary" type="button" disabled={busy} onClick={() => picker.current?.click()}>
          <Plus size={17} /> {preparing ? "Checking files…" : "Choose files"}
        </button>
      </div>
      <div className="intake-footer">
        <button className="text-button" type="button" disabled={busy} onClick={() => void queueFiles(() =>
          Promise.all(Array.from({ length: Math.min(2, PAGE_COUNT - target.page + 1) }, (_, index) =>
            demoFile(target.page + index, target.stage))))}>Load demo files</button>
        <label className="failure-toggle"><input type="checkbox" checked={simulateFailure} disabled={busy}
          onChange={(event) => setSimulateFailure(event.target.checked)} /> Fail next confirmation</label>
      </div>
    </section>
  );

  const queue = <Queue jobs={jobs} busy={busy} onSend={sendFiles} onRemove={removeJob} onPreview={openPreview} />;

  const inspector = (
    <section className="inspector panel" aria-labelledby="inspector-heading">
      <div className="panel-heading"><div><h2 id="inspector-heading"><DestinationLabel target={target} /></h2>
        <p>{selectedAsset ? selectedAsset.name : "This page has no image for this stage."}</p></div></div>
      {selectedAsset ? <button className="inspection-art" type="button" aria-label="Open image preview"
        onClick={() => openPreview(selectedAsset, target)}><img src={selectedAsset.url} alt="" /><ZoomIn size={19} aria-hidden="true" /></button>
        : <div className="inspection-empty"><ImageIcon size={25} /><span>Waiting for artwork</span></div>}
      {selectedAsset ? <p className="inspection-meta">{assetDetails(selectedAsset)}</p> : null}
    </section>
  );

  const renderTile = (page: number) => {
    const item = { page, stage: target.stage };
    return <Tile key={page} asset={assets[assetKey(item)]} target={item} selected={target.page === page} onSelect={() => setTarget(item)} />;
  };

  const inventory = variant === "pipeline" ? (
      <section className="pipeline panel" aria-labelledby="pipeline-heading">
        <div className="panel-heading"><div><h2 id="pipeline-heading">Page inventory</h2>
          <p>Follow one page across the production stages. Select a cell to choose its destination.</p></div></div>
        <div className="table-scroll" role="region" tabIndex={0} aria-label="Scrollable page inventory">
          <table><thead><tr><th scope="col">Page</th>{STAGES.map((stage) => <th scope="col" key={stage.id}>{stage.name}</th>)}</tr></thead>
            <tbody>{PAGES.map((page) => <tr key={page}><th scope="row">{pageLabel(page)}</th>
              {STAGES.map((stage) => {
                const item = { page, stage: stage.id };
                const key = assetKey(item);
                const available = Boolean(assets[key]);
                return <td key={stage.id}><button className="matrix-cell" type="button" aria-pressed={assetKey(target) === key}
                  aria-label={`Page ${pageLabel(page)}, ${stage.name}: ${available ? "available" : "missing"}`} onClick={() => setTarget(item)}>
                  {available ? <Check size={15} /> : <Plus size={15} />} <span>{available ? "Ready" : "Missing"}</span>
                </button></td>;
              })}
            </tr>)}</tbody>
          </table>
        </div>
      </section>
  ) : (
      <section className="sheet panel" aria-labelledby="sheet-heading">
        <div className="panel-heading"><div><h2 id="sheet-heading">Chapter contact sheet</h2>
          <p>Inspect a stage one page at a time.</p></div><span className="count">{PAGE_COUNT} pages</span></div>
        <div className="stage-tabs" role="group" aria-label="Asset types">
          {STAGES.map((stage) => <button key={stage.id} type="button" aria-pressed={target.stage === stage.id}
            onClick={() => setTarget({ ...target, stage: stage.id })}>{stage.name}
            <span>{PAGES.filter((page) => assets[assetKey({ page, stage: stage.id })]).length}</span>
          </button>)}
        </div>
        <div className="sheet-tiles">{PAGES.map(renderTile)}</div>
      </section>
  );

  let content: ReactNode;
  if (variant === "intake") {
    content = <div className="intake-layout"><div className="stack">{chooser}{queue}</div>
      <div className="stack"><section className="panel quick-inventory" aria-labelledby="quick-heading">
        <div className="panel-heading"><div><h2 id="quick-heading">{stageLabel(target.stage)} pages</h2>
          <p>Find a destination or review a confirmed image.</p></div></div>
        <div className="quick-tiles">{PAGES.map(renderTile)}</div>
      </section>{inspector}</div>
    </div>;
  } else {
    content = <div className="sheet-layout">
      {inventory}
      <div className="stack">{chooser}{inspector}{queue}</div>
    </div>;
  }

  return <main className="workspace" data-variant={variant}>
    <header className="topbar">
      <div className="brand" aria-label="NYXO"><span className="brand-mark" aria-hidden="true"><i /><i /></span> NYXO</div>
      <span className="breadcrumb"><span>Production</span><ChevronRight size={13} aria-hidden="true" /> <strong>Assets</strong></span>
      <span className="prototype-chip"><FlaskConical size={14} /> J3 prototype</span>
    </header>
    <div className="workspace-body">
      <div className="masthead">
        <div className="heading-copy"><p className="chapter-label"><span /> Night Signal / Chapter 03</p>
          <h1>Chapter assets<span>.</span></h1><p>Review the artwork and fill the gaps before quality review.</p>
        </div>
        <div className="chapter-stats" aria-label="Release snapshot">
          <div><strong>{finalCount}/{PAGE_COUNT}</strong><span>Final pages</span></div>
          <div><strong>{total}</strong><span>Asset slots filled</span></div>
        </div>
      </div>
      <div className="view-bar">
        <p className="variant-description"><activeVariant.Icon size={16} aria-hidden="true" />
          <span>{activeVariant.description}</span></p>
        <div className="view-options" role="group" aria-label="Inventory view">
          <button type="button" aria-pressed={variant === "sheet"} onClick={() => changeView("sheet")}>
            <LayoutGrid size={16} aria-hidden="true" /> Contact sheet
          </button>
          <button type="button" aria-pressed={variant === "pipeline"} onClick={() => changeView("pipeline")}>
            <List size={16} aria-hidden="true" /> Stage matrix
          </button>
        </div>
      </div>
      <input ref={picker} type="file" hidden multiple accept={IMAGE_TYPES.join(",")}
        aria-label="Choose chapter images" onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) void queueFiles(() => files);
        }} />
      <p className="sr-only" role="status">{announcement}</p>
      {content}
      <footer className="workspace-note"><span /> Demo release · Uploads are simulated and files stay in this tab.</footer>
    </div>
    <PreviewDialog dialog={dialog} asset={preview?.asset} target={preview?.target ?? target} />
  </main>;
}
