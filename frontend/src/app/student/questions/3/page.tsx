import type { Metadata } from "next";
import { FeedbackScreen } from "@/components/student/FeedbackScreen";

export const metadata: Metadata = { title: "প্রশ্ন ৩ · নিউটনের গতির দ্বিতীয় সূত্র" };

/** 08 Student Feedback (Mobile). */
export default function Page() {
  return <FeedbackScreen />;
}
