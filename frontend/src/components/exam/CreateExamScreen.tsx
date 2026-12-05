"use client";

import { useState } from "react";
import { nusratAnswers } from "@/data/demo";
import { editingQuestion } from "@/data/exam";
import { ExamHeader, SetupSteps } from "./ExamHeader";
import { QuestionEditor } from "./QuestionEditor";
import { QuestionOutline } from "./QuestionOutline";

const startingMarks = nusratAnswers.find((q) => q.number === editingQuestion)?.max ?? 0;

/** 03 Create Exam & Rubric: step 2 of setting up the Annual exam, editing question 3. */
export function CreateExamScreen() {
  // The question's marks feed both the rubric split and the exam total in the list.
  const [marks, setMarks] = useState(startingMarks);

  return (
    <div className="flex flex-col gap-[22px]">
      <ExamHeader />
      <SetupSteps />
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <QuestionOutline editingMarks={marks} />
        <QuestionEditor marks={marks} onMarksChange={setMarks} />
      </div>
    </div>
  );
}
