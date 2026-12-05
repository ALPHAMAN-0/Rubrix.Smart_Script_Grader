import type { Metadata } from "next";
import { CreateExamScreen } from "@/components/exam/CreateExamScreen";

export const metadata: Metadata = { title: "New exam: questions & rubric" };

export default function Page() {
  return <CreateExamScreen />;
}
