"use client";

import { useCallback, useState } from "react";
import type { StudentLanguage } from "@/data/student";
import { useSettings, type Settings } from "@/lib/settings";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

const NOTHING_SAVED: Partial<Settings> = {};

/**
 * The student screens' language. It is the interface language from Settings
 * (`useSettings().language`), remembered in this browser, but the student
 * screens open in Bangla until someone picks a language: Settings' own
 * default, English, is the teacher's.
 *
 * `embedded` screens (the phones drawn on the landing page) keep their own
 * language and never change the saved one.
 */
export function useStudentLanguage(embedded = false): [StudentLanguage, (next: StudentLanguage) => void] {
  const [saved] = useStore(STORE_KEYS.settings, NOTHING_SAVED);
  const { update } = useSettings();
  const [local, setLocal] = useState<StudentLanguage>("bn");

  const remember = useCallback((language: StudentLanguage) => update({ language }), [update]);

  if (embedded) return [local, setLocal];
  return [saved.language ?? "bn", remember];
}
