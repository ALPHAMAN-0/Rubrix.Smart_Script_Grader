import type { Metadata } from "next";
import { ProfileScreen } from "@/components/student/ProfileScreen";

export const metadata: Metadata = { title: "আমি" };

/** 16 Student Profile (Mobile). */
export default function Page() {
  return <ProfileScreen />;
}
