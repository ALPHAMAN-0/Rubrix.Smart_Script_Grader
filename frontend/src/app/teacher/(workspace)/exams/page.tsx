import type { Metadata } from "next";
import { ExamsScreen } from "@/components/exams/ExamsScreen";

export const metadata: Metadata = { title: "Exams & rubrics" };

export default function Page() {
  return <ExamsScreen />;
}
