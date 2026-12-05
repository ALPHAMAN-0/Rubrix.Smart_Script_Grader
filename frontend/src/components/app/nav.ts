import { ChartColumn, ClipboardCheck, FileText, LayoutDashboard, Upload, Users, type LucideIcon } from "lucide-react";
import { dashboardPipeline } from "@/data/demo";

const marked = dashboardPipeline.find((s) => s.key === "marked")!.count;
const approved = dashboardPipeline.find((s) => s.key === "approved")!.count;

export const REVIEW_COUNT = marked - approved;

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Paths (without trailing slash) that make this item current. */
  match: (path: string) => boolean;
  count?: number;
}

export const TEACHER_NAV: NavItem[] = [
  { label: "Home", href: "/teacher/", icon: LayoutDashboard, match: (p) => p === "/teacher" },
  { label: "Exams & rubrics", href: "/teacher/exams/new/", icon: FileText, match: (p) => p.startsWith("/teacher/exams") },
  { label: "Upload scripts", href: "/teacher/upload/", icon: Upload, match: (p) => p.startsWith("/teacher/upload") },
  { label: "Review", href: "/teacher/review/", icon: ClipboardCheck, match: (p) => p.startsWith("/teacher/review"), count: REVIEW_COUNT },
  // No screen of its own in the design: opens the students table in Analytics.
  { label: "Students", href: "/teacher/analytics/#support", icon: Users, match: () => false },
  { label: "Analytics", href: "/teacher/analytics/", icon: ChartColumn, match: (p) => p.startsWith("/teacher/analytics") },
];

export function normalisePath(path: string | null): string {
  if (!path) return "/";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function navLabel(item: NavItem): string | undefined {
  return item.count ? `${item.label}, ${item.count} scripts waiting` : undefined;
}
