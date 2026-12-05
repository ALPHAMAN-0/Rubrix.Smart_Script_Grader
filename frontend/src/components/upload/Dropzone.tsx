"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { FileText, FileUp, FolderOpen, Info, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ACCEPTED_EXTENSIONS, MAX_FILE_MB, checkFile, formatFileSize } from "@/data/upload";
import { cn } from "@/lib/cn";

interface QueuedFile {
  id: number;
  name: string;
  size: number;
}

/** Secondary button look (see ui/Button) for the label that opens the file picker. */
const PICKER =
  "btn inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-sm bg-surface px-4 text-sm leading-5 font-semibold whitespace-nowrap text-ink ring-1 ring-line-strong ring-inset hover:shadow-chip hover:ring-ink-2/50 max-md:min-h-11 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky";

/**
 * The drop area. Files the teacher picks or drops are listed here, then added to
 * the batch on this device: this mockup has no server, so nothing is sent anywhere.
 */
export function Dropzone({ onAdd }: { onAdd: (files: { name: string; size: number }[]) => void }) {
  const titleId = useId();
  const nextId = useRef(0);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [turnedAway, setTurnedAway] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [addedCount, setAddedCount] = useState<number | null>(null);

  function addFiles(files: Iterable<File>) {
    const added: QueuedFile[] = [];
    const reasons: string[] = [];
    for (const file of files) {
      const check = checkFile(file);
      if (check.ok) added.push({ id: nextId.current++, name: file.name, size: file.size });
      else reasons.push(check.reason);
    }
    setQueue((current) => [...current, ...added]);
    setTurnedAway(reasons);
    setAddedCount(null);
  }

  function addToBatch() {
    onAdd(queue.map(({ name, size }) => ({ name, size })));
    setAddedCount(queue.length);
    setQueue([]);
    setTurnedAway([]);
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    // Let the same file be picked again after it is removed.
    event.target.value = "";
  }

  function onDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setDragging(false);
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  const remove = (id: number) => setQueue((current) => current.filter((file) => file.id !== id));

  return (
    <section
      aria-labelledby={titleId}
      data-dragging={dragging}
      onDragEnter={onDragOver}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-3.5 rounded-[12px] border-[1.5px] border-dashed px-5 py-8 text-center transition-colors md:px-8 md:py-9",
        dragging ? "border-sky bg-sky-soft/40" : "border-line-strong bg-surface",
      )}
    >
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-[12px] bg-sunken text-ink">
        <FileUp size={24} strokeWidth={2} />
      </span>
      <h2 id={titleId} className="text-lg leading-[23px] font-semibold text-ink">
        Drop scanned PDFs or phone photos here
      </h2>
      <p className="max-w-[460px] text-sm leading-[22px] text-ink-2">
        One PDF per student, or a whole stack in one file. Rubrix finds the roll number on page 1 and splits the stack
        for you.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1.5">
        {/* The input sits inside its label so the label can show the keyboard focus ring. */}
        <label className={PICKER}>
          <FolderOpen aria-hidden="true" size={16} strokeWidth={2} />
          Choose files
          <input
            type="file"
            multiple
            accept={ACCEPTED_EXTENSIONS.join(",")}
            onChange={onPick}
            className="sr-only"
          />
        </label>
        <p className="inline-flex items-center gap-2 px-4 py-[9px] text-[13px] leading-[18px] font-medium text-ink-2">
          <Info aria-hidden="true" size={16} strokeWidth={2} className="shrink-0" />
          PDF, JPG or PNG · up to {MAX_FILE_MB} MB each
        </p>
      </div>

      {queue.length > 0 && (
        <ul aria-label="Chosen files" className="mt-1 flex w-full max-w-[520px] flex-col gap-2 text-left">
          {queue.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-3 rounded-[8px] border border-line bg-canvas py-1.5 pr-1.5 pl-3"
            >
              <FileText aria-hidden="true" size={16} strokeWidth={2} className="shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] font-semibold text-ink">{file.name}</span>
              <span className="shrink-0 font-mono text-[11px] text-muted">{formatFileSize(file.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => remove(file.id)}
                className="grid size-8 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-sunken hover:text-ink max-md:size-11"
              >
                <X aria-hidden="true" size={16} strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {queue.length > 0 && (
        <div className="-mt-1.5 flex w-full max-w-[520px] flex-wrap items-center justify-between gap-x-3 gap-y-2 text-left">
          <p className="min-w-0 flex-1 basis-[240px] text-xs leading-[18px] text-muted">
            These files stay on this device. In this demo the clean-up and the reading are simulated.
          </p>
          <Button icon={Plus} size="sm" onClick={addToBatch}>
            Add to batch
          </Button>
        </div>
      )}

      {/* Always rendered so screen readers hear what changes; empty, it cancels the gap above it. */}
      <div aria-live="polite" className="flex w-full max-w-[520px] flex-col gap-1 text-left empty:-mt-3.5">
        {addedCount !== null && (
          <p className="text-xs leading-[18px] font-semibold text-ok-text">
            Added {addedCount} {addedCount === 1 ? "file" : "files"} to this batch.
          </p>
        )}
        {turnedAway.map((reason) => (
          <p key={reason} className="text-xs leading-[18px] font-semibold text-warn-text">
            {reason}
          </p>
        ))}
      </div>
    </section>
  );
}
