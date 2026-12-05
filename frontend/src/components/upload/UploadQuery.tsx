"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

export interface UploadLink {
  /** ?roll=N: the row to highlight. */
  roll: number | null;
  /** ?unmatched=1: open the match dialog for the script with no roll number. */
  unmatched: boolean;
}

function QueryReader({ onLink }: { onLink: (link: UploadLink) => void }) {
  const params = useSearchParams();
  const roll = params.get("roll");
  const unmatched = params.get("unmatched") === "1";

  useEffect(() => {
    const n = Number(roll);
    onLink({ roll: roll !== null && Number.isInteger(n) && n > 0 ? n : null, unmatched });
  }, [roll, unmatched, onLink]);

  return null;
}

/**
 * Reads the links other screens use (`/teacher/upload/?roll=9`, `?unmatched=1`).
 * In its own Suspense boundary so the rest of the page stays prerendered.
 */
export function UploadQuery({ onLink }: { onLink: (link: UploadLink) => void }) {
  return (
    <Suspense fallback={null}>
      <QueryReader onLink={onLink} />
    </Suspense>
  );
}
