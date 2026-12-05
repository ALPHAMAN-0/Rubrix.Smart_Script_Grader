"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import { practiceSets } from "@/data/practice-sets";
import { SetDetail } from "./SetDetail";
import { SetList } from "./SetList";
import { SetQuery } from "./SetQuery";
import { usePracticeSets } from "./usePracticeSets";

const crumb = `Analytics · ${annualExam.name}, ${annualExam.subject}, ${annualExam.classLabel} Section ${annualExam.section}`;

/** 06b Practice Sets: the teacher checks, edits, approves and sends each drafted set. */
export function PracticeSetsScreen() {
  const { read, approve, send, saveEdit } = usePracticeSets();
  const [selectedId, setSelectedId] = useState(practiceSets[0].id);
  const detail = useRef<HTMLElement>(null);
  const selected = practiceSets.find((set) => set.id === selectedId) ?? practiceSets[0];
  const sentCount = practiceSets.filter((set) => read(set.id).status === "sent").length;

  const onSet = useCallback((id: string) => {
    if (practiceSets.some((set) => set.id === id)) setSelectedId(id);
  }, []);

  function choose(id: string) {
    setSelectedId(id);
    // On narrow screens the set opens below the list: bring it into view.
    if (typeof window.matchMedia === "function" && window.matchMedia("(max-width: 1023px)").matches) {
      detail.current?.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div className="flex flex-col gap-[22px]">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-muted">{crumb}</p>
          <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[30px] md:leading-9">Practice sets</h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <p className="text-[13px] leading-[17px] text-muted">
            {sentCount} of {practiceSets.length} sets sent
          </p>
          <Button variant="secondary" icon={ArrowLeft} href="/teacher/analytics/#support">
            Back to analytics
          </Button>
        </div>
      </header>
      <p className="max-w-[780px] text-sm leading-[22px] text-ink-2">
        Rubrix drafted five questions for each student who scored below half, from the topics they lost marks on, and a set for the whole
        class on the weakest topic. Check each set: edit any question, approve it, then send it.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <SetList sets={practiceSets} statusOf={(id) => read(id).status} selectedId={selected.id} onSelect={choose} />
        <SetDetail
          ref={detail}
          key={selected.id}
          set={selected}
          saved={read(selected.id)}
          onApprove={() => approve(selected.id)}
          onSend={() => send(selected.id)}
          onSaveEdit={(questionId, edit) => saveEdit(selected.id, questionId, edit)}
        />
      </div>
      <SetQuery onSet={onSet} />
    </div>
  );
}
