import type { Metadata } from "next";
import { ExamDetailsScreen } from "@/components/exam/ExamDetailsScreen";

export const metadata: Metadata = { title: "New exam: details" };

export default function Page() {
  return <ExamDetailsScreen />;
}
