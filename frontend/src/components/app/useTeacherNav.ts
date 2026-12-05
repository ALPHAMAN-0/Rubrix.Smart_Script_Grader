"use client";

import { useMemo } from "react";
import { useDashboardCounts } from "@/components/dashboard/useDashboard";
import { TEACHER_NAV, type NavItem } from "./nav";

/** The workspace nav with the Review count following the teacher's approvals. */
export function useTeacherNav(): NavItem[] {
  const { readyForReview } = useDashboardCounts();
  return useMemo(
    () => TEACHER_NAV.map((item) => (item.count !== undefined ? { ...item, count: readyForReview } : item)),
    [readyForReview],
  );
}
