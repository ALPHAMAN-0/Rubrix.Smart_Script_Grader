"use client";

import { useCallback, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { sectionA } from "@/data/demo";
import { batchSummary, studentsWithoutScript, uploadCrumb, type BatchRow } from "@/data/upload";
import { BatchTable, type BatchFocus } from "./BatchTable";
import { CleanupPreview } from "./CleanupPreview";
import { Dropzone } from "./Dropzone";
import { MarkingRunPanel } from "./MarkingRunPanel";
import { MatchDialog } from "./MatchDialog";
import { PhoneUploadCard } from "./PhoneUploadCard";
import { UploadQuery, type UploadLink } from "./UploadQuery";
import { useMarkingRun } from "./useMarkingRun";
import { useUploads } from "./useUploads";

function MarkButton({ ready, marked, onStart }: { ready: number; marked: number; onStart: () => void }) {
  if (ready === 0 && marked > 0) {
    return (
      <Button href="/teacher/review/" icon={ArrowRight} iconAfter>
        Open review
      </Button>
    );
  }
  return (
    <Button icon={Play} onClick={onStart} disabled={ready === 0}>
      Mark the {ready} ready {ready === 1 ? "script" : "scripts"}
    </Button>
  );
}

/** 04 Upload Scripts (with 04b Match Student and 04c Marking Run). Everything happens in this browser. */
export function UploadScreen() {
  const { rows, requestPhoto, undoRequest, match, addFiles, markScripts } = useUploads();
  const marking = useMarkingRun(markScripts);
  const [focus, setFocus] = useState<BatchFocus | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);

  const summary = batchSummary(rows);
  const matching: BatchRow | null = rows.find((row) => row.id === matchId && row.canMatch) ?? null;
  const running = marking.run?.status === "running";

  const onLink = useCallback(({ roll, unmatched }: UploadLink) => {
    if (unmatched) {
      setMatchId("unmatched");
      setFocus({ key: "unmatched", block: "center" });
    } else if (roll !== null) {
      setFocus({ key: `roll:${roll}`, block: "center" });
    }
  }, []);

  function onMatched(roll: number) {
    if (!matching) return;
    match(matching.id, roll);
    setFocus({ key: matching.id, block: "nearest" });
    setMatchId(null);
  }

  function onAdd(files: { name: string; size: number }[]) {
    const [first] = addFiles(files);
    if (first) setFocus({ key: first, block: "nearest" });
  }

  return (
    <div className="flex flex-col gap-[22px]">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-muted">{uploadCrumb}</p>
          <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[30px] md:leading-9">Upload answer scripts</h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <p className="text-[13px] leading-[17px] text-muted">
            {summary.students} of {sectionA.students} students uploaded
          </p>
          {!running && (
            <MarkButton
              ready={summary.ready}
              marked={summary.marked}
              onStart={() => marking.start(rows.filter((row) => row.group === "ready").map((row) => row.id))}
            />
          )}
        </div>
      </header>

      {marking.run && <MarkingRunPanel run={marking.run} rows={rows} onCancel={marking.cancel} onDismiss={marking.dismiss} />}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Dropzone onAdd={onAdd} />
        <PhoneUploadCard />
      </div>
      <div className="grid items-start gap-5 min-[1360px]:grid-cols-[minmax(0,1fr)_300px]">
        <BatchTable
          rows={rows}
          focus={focus}
          activeId={matching?.id ?? null}
          onRequestPhoto={requestPhoto}
          onUndoRequest={undoRequest}
          onMatch={setMatchId}
        />
        <CleanupPreview />
      </div>

      <MatchDialog script={matching} students={studentsWithoutScript(rows)} onMatch={onMatched} onClose={() => setMatchId(null)} />
      <UploadQuery onLink={onLink} />
    </div>
  );
}
