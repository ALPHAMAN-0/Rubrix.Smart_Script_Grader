import type { Metadata } from "next";
import { DashboardScreen } from "@/components/dashboard/DashboardScreen";

export const metadata: Metadata = { title: "Home" };

export default function TeacherDashboardPage() {
  return <DashboardScreen />;
}
