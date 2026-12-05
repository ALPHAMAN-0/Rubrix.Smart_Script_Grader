"use client";

import { useMemo } from "react";
import { dashboardCounts, needsAfterUploads } from "@/data/dashboard";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

/**
 * What the dashboard reads from the other screens: the review of Nusrat's
 * script, the results release and the upload batch. The server render (and a
 * fresh browser) shows the demo's numbers.
 */
export function useDashboardCounts() {
  const [review] = useStore<unknown>(STORE_KEYS.review, null);
  const [release] = useStore<unknown>(STORE_KEYS.release, null);
  return useMemo(() => dashboardCounts(review, release), [review, release]);
}

export function useNeeds() {
  const [uploads] = useStore<unknown>(STORE_KEYS.uploads, null);
  return useMemo(() => needsAfterUploads(uploads), [uploads]);
}
