import type { Metadata } from "next";
import { Suspense } from "react";
import { StudentsRoute } from "@/components/students/StudentsRoute";
import { StudentsScreen } from "@/components/students/StudentsScreen";

export const metadata: Metadata = { title: "Students" };

// The static page carries the whole roster; `?roll=N` opens a student's panel once it loads.
export default function Page() {
  return (
    <Suspense fallback={<StudentsScreen />}>
      <StudentsRoute />
    </Suspense>
  );
}
