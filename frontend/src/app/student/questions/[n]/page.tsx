import type { Metadata } from "next";
import { FeedbackScreen } from "@/components/student/FeedbackScreen";
import { examQuestion, examQuestions } from "@/data/exam-content";
import { toBanglaDigits } from "@/lib/marks";

interface Props {
  params: Promise<{ n: string }>;
}

/** The static export builds one page per exam question; any other number is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return examQuestions.map((q) => ({ n: String(q.number) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const q = examQuestion(Number((await params).n));
  return { title: `প্রশ্ন ${toBanglaDigits(q.number)} · ${q.titleBn}` };
}

/** 08 Student Feedback (Mobile), for questions 1 to 6. */
export default async function Page({ params }: Props) {
  const { n } = await params;
  return <FeedbackScreen question={Number(n)} />;
}
