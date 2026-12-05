import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import ResultPage, { metadata as resultMetadata } from "@/app/student/page";
import QuestionPage, * as questionRoute from "@/app/student/questions/[n]/page";
import PracticePage, { metadata as practiceMetadata } from "@/app/student/practice/page";
import ProfilePage, { metadata as profileMetadata } from "@/app/student/me/page";

const params = (n: string) => ({ params: Promise.resolve({ n }) });

beforeEach(() => localStorage.clear());

describe("student pages", () => {
  it("/student/ renders the result with its h1 and title", () => {
    render(<ResultPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("বার্ষিক পরীক্ষার ফল");
    expect(screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" })).toBeInTheDocument();
    expect(resultMetadata.title).toBe("বার্ষিক পরীক্ষার ফল");
  });

  it("/student/questions/N/ is built for the six questions only", () => {
    expect(questionRoute.generateStaticParams()).toEqual(["1", "2", "3", "4", "5", "6"].map((n) => ({ n })));
    expect(questionRoute.dynamicParams).toBe(false);
  });

  it("/student/questions/3/ renders question 3's feedback with its h1 and title", async () => {
    render(await QuestionPage(params("3")));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("প্রশ্ন ৩");
    expect((await questionRoute.generateMetadata(params("3"))).title).toBe("প্রশ্ন ৩ · নিউটনের গতির দ্বিতীয় সূত্র");
  });

  it("/student/questions/6/ renders question 6", async () => {
    render(await QuestionPage(params("6")));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^প্রশ্ন ৬$/);
    expect((await questionRoute.generateMetadata(params("6"))).title).toBe("প্রশ্ন ৬ · কাজ ও শক্তি");
  });

  it("/student/practice/ renders the practice set", () => {
    render(<PracticePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^অনুশীলন$/);
    expect(practiceMetadata.title).toBe("অনুশীলন");
  });

  it("/student/me/ renders the profile", () => {
    render(<ProfilePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^আমি$/);
    expect(profileMetadata.title).toBe("আমি");
  });
});
