"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

function QueryReader({ onSet }: { onSet: (id: string) => void }) {
  const set = useSearchParams().get("set");
  useEffect(() => {
    if (set) onSet(set);
  }, [set, onSet]);
  return null;
}

/** Reads `?set=class` or `?set=roll-9` (links from analytics), in its own Suspense boundary. */
export function SetQuery({ onSet }: { onSet: (id: string) => void }) {
  return (
    <Suspense fallback={null}>
      <QueryReader onSet={onSet} />
    </Suspense>
  );
}
