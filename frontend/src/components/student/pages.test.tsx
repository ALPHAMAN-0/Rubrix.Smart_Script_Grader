import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResultPage, { metadata as resultMetadata } from "@/app/student/page";
import FeedbackPage, { metadata as feedbackMetadata } from "@/app/student/questions/3/page";

describe("student pages", () => {
  it("/student/ renders the result with its h1 and title", () => {
    render(<ResultPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("বার্ষিক পরীক্ষার ফল");
    expect(screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" })).toBeInTheDocument();
    expect(resultMetadata.title).toBe("বার্ষিক পরীক্ষার ফল");
  });

  it("/student/questions/3/ renders the feedback with its h1 and title", () => {
    render(<FeedbackPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("প্রশ্ন ৩");
    expect(feedbackMetadata.title).toBe("প্রশ্ন ৩ · নিউটনের গতির দ্বিতীয় সূত্র");
  });
});
