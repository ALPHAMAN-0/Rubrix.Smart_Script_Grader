"use client";

import { useSearchParams } from "next/navigation";
import { parseRoll } from "@/data/students";
import { StudentsScreen } from "./StudentsScreen";

/** Reads `?roll=N` from the address. The page wraps it in <Suspense> for the static export. */
export function StudentsRoute() {
  const params = useSearchParams();
  return <StudentsScreen urlRoll={parseRoll(params.get("roll"))} />;
}
