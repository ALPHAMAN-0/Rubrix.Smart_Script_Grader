"use client";

import { useSearchParams } from "next/navigation";
import { parseQuestion } from "@/data/review";
import { ReviewScreen } from "./ReviewScreen";

/** Reads `?q=N` from the address. The page wraps it in <Suspense> for the static export. */
export function ReviewRoute() {
  const params = useSearchParams();
  return <ReviewScreen initialQuestion={parseQuestion(params.get("q")) ?? undefined} />;
}
