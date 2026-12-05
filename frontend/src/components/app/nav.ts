import { ChartColumn, ClipboardCheck, FileText, LayoutDashboard, Upload, Users, type LucideIcon } from "lucide-react";
import { dashboardPipeline } from "@/data/demo";
import type { NavKey, ShellText } from "./shellText";

const marked = dashboardPipeline.find((s) => s.key === "marked")!.count;
const approved = dashboardPipeline.find((s) => s.key === "approved")!.count;

export const REVIEW_COUNT = marked - approved;

export interface NavItem {
  key: NavKey;
  /** The English label; the interface language picks the shown one from shellText. */
  label: string;
  href: string;
  icon: LucideIcon;
  /** Paths (without trailing slash) that make this item current. */
  match: (path: string) => boolean;
  count?: number;
}

export const TEACHER_NAV: NavItem[] = [
  { key: "home", label: "Home", href: "/teacher/", icon: LayoutDashboard, match: (p) => p === "/teacher" },
  // The list of exams; the editor and the release page below it keep this item current.
  { key: "exams", label: "Exams & rubrics", href: "/teacher/exams/", icon: FileText, match: (p) => p.startsWith("/teacher/exams") },
  { key: "upload", label: "Upload scripts", href: "/teacher/upload/", icon: Upload, match: (p) => p.startsWith("/teacher/upload") },
  {
    key: "review",
    label: "Review",
    href: "/teacher/review/",
    icon: ClipboardCheck,
    match: (p) => p.startsWith("/teacher/review"),
    count: REVIEW_COUNT,
  },
  { key: "students", label: "Students", href: "/teacher/students/", icon: Users, match: (p) => p.startsWith("/teacher/students") },
  { key: "analytics", label: "Analytics", href: "/teacher/analytics/", icon: ChartColumn, match: (p) => p.startsWith("/teacher/analytics") },
];

export function normalisePath(path: string | null): string {
  if (!path) return "/";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** "Review, 14 scripts waiting" when the item has a count; otherwise the visible label names it. */
export function navLabel(item: NavItem, text?: ShellText): string | undefined {
  if (!item.count) return undefined;
  const label = text ? text.nav[item.key] : item.label;
  const waiting = text ? text.waiting(item.count) : `${item.count} scripts waiting`;
  return `${label}, ${waiting}`;
}
