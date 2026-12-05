"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

function QueryReader({ onQuestion }: { onQuestion: (value: string | null) => void }) {
  const q = useSearchParams().get("q");
  useEffect(() => onQuestion(q), [q, onQuestion]);
  return null;
}

/**
 * Reads `?q=N` (the question to open). In its own Suspense boundary so the rest of
 * the editor stays prerendered in the static export.
 */
export function ExamQuery({ onQuestion }: { onQuestion: (value: string | null) => void }) {
  return (
    <Suspense fallback={null}>
      <QueryReader onQuestion={onQuestion} />
    </Suspense>
  );
}
