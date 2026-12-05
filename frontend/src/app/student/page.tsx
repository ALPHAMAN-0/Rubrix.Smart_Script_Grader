import type { Metadata } from "next";
import { ResultScreen } from "@/components/student/ResultScreen";

export const metadata: Metadata = { title: "বার্ষিক পরীক্ষার ফল" };

/** 07 Student Result (Mobile). */
export default function Page() {
  return <ResultScreen />;
}
