// One entry per screen in doc/SmartScriptGrader.pen.
export const ROUTES = [
  { frame: "01 Landing Page", path: "/", heading: "Handwritten scripts, marked with reasons." },
  { frame: "02 Teacher Dashboard", path: "/teacher/", heading: /^Good (morning|afternoon|evening), Shirin$/ },
  { frame: "03 Create Exam & Rubric", path: "/teacher/exams/new/", heading: "Annual exam · Physics, Class 9" },
  { frame: "04 Upload Scripts", path: "/teacher/upload/", heading: "Upload answer scripts" },
  { frame: "05 Script Review", path: "/teacher/review/", heading: "Nusrat Jahan" },
  { frame: "06 Class Analytics", path: "/teacher/analytics/", heading: "Physics, Class 9 Section B" },
  { frame: "07 Student Result (Mobile)", path: "/student/", heading: "বার্ষিক পরীক্ষার ফল" },
  { frame: "08 Student Feedback (Mobile)", path: "/student/questions/3/", heading: "প্রশ্ন ৩" },
] as const;
