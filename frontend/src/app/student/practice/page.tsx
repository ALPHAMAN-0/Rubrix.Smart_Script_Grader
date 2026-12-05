import type { Metadata } from "next";
import { PracticeScreen } from "@/components/student/PracticeScreen";

export const metadata: Metadata = { title: "অনুশীলন" };

/** 15 Student Practice (Mobile). */
export default function Page() {
  return <PracticeScreen />;
}
