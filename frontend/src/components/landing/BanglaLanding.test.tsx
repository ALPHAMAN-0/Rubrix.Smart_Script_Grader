import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LandingPage } from "./LandingPage";

const REPO = "https://github.com/ALPHAMAN-0/Rubrix.Smart_Script_Grader";
const H1 = "হাতে লেখা খাতা, নম্বর কারণসহ।";

function region(name: string | RegExp) {
  return screen.getByRole("region", { name });
}

describe("LandingPage in Bangla (/bn/)", () => {
  it("has one h1: the Bangla headline", () => {
    render(<LandingPage lang="bn" />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(H1);
    expect(screen.getByRole("heading", { level: 1, name: H1 })).toBeInTheDocument();
  });

  it("marks the page as Bangla: header, main and footer carry lang=bn", () => {
    render(<LandingPage lang="bn" />);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    expect(main).toHaveAttribute("lang", "bn");
    expect(screen.getByRole("navigation", { name: "প্রধান" }).closest("header")).toHaveAttribute("lang", "bn");
    expect(screen.getByRole("contentinfo")).toHaveAttribute("lang", "bn");
  });

  it("links the Bangla nav items to sections that exist on the page", () => {
    const { container } = render(<LandingPage lang="bn" />);
    const nav = screen.getByRole("navigation", { name: "প্রধান" });
    const anchors = [
      ["কীভাবে কাজ করে", "#how"],
      ["শিক্ষকদের জন্য", "#teachers"],
      ["শিক্ষার্থীদের জন্য", "#students"],
      ["বাংলা", "#bangla"],
      ["প্রভাব", "#impact"],
    ] as const;
    for (const [name, href] of anchors) {
      expect(within(nav).getByRole("link", { name })).toHaveAttribute("href", href);
      expect(container.querySelector(href)).not.toBeNull();
    }
  });

  it("leads back to English, to the demo sign-in and into the demo", () => {
    render(<LandingPage lang="bn" />);
    const header = screen.getByRole("navigation", { name: "প্রধান" }).closest("header")!;
    const english = within(header).getByRole("link", { name: "English" });
    expect(english).toHaveAttribute("href", "/");
    expect(english).toHaveAttribute("lang", "en");
    expect(within(header).getByRole("link", { name: "সাইন ইন" })).toHaveAttribute("href", "/signin/");
    expect(within(header).getByRole("link", { name: "ডেমো দেখুন" })).toHaveAttribute("href", "/teacher/");
    // বাংলা in this nav is the section anchor; nothing links back to the page itself.
    expect(within(header).getByRole("link", { name: "বাংলা" })).toHaveAttribute("href", "#bangla");
    expect(header.querySelector('a[href="/bn/"]')).toBeNull();
  });

  it("translates the hero: eyebrow, copy, CTAs, facts and the reading chip", () => {
    render(<LandingPage lang="bn" />);
    expect(screen.getByText("যাঁরা হাতে লেখা খাতা দেখেন, সেই শিক্ষকদের জন্য")).toBeInTheDocument();
    expect(screen.getByText(/^Rubrix আপনার শিক্ষার্থীদের হাতে লেখা বাংলা ও ইংরেজি উত্তর পড়ে/)).toBeInTheDocument();
    // The English page carries one line in Bangla; the Bangla page carries the same line in English.
    expect(screen.getByText(/^Handwritten scripts, marked against your rubric\./)).toHaveAttribute("lang", "en");
    expect(screen.getByRole("link", { name: "ডেমো পরীক্ষা দেখুন" })).toHaveAttribute("href", "/teacher/");
    expect(screen.getByRole("link", { name: "কীভাবে কাজ করে দেখুন" })).toHaveAttribute("href", "#how");
    const facts = screen.getByRole("list", { name: "Rubrix যা নিয়ে কাজ করে" });
    expect(within(facts).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "ফোনের ছবি বা স্ক্যান",
      "বাংলা ও ইংরেজি",
      "প্রতিটি নম্বর আপনার অনুমোদনে",
    ]);
    expect(screen.getByText("হাতের লেখা পড়া হয়েছে")).toBeInTheDocument();
    expect(screen.getByText("৯৪% নিশ্চিত")).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "নুসরাত জাহানের উত্তর, প্রশ্ন ৩, পৃষ্ঠা ২" })).toBeInTheDocument();
  });

  it("accepts the hero card's marks and then opens the script", async () => {
    render(<LandingPage lang="bn" />);
    await userEvent.click(screen.getByRole("button", { name: "৩.৫ নম্বর গ্রহণ করুন" }));
    expect(screen.getByRole("link", { name: "খাতাটি খুলুন" })).toHaveAttribute("href", "/teacher/review/");
  });

  it("translates the problems and the six steps", () => {
    render(<LandingPage lang="bn" />);
    const problem = region("প্রতিটি পরীক্ষার পর খাতার স্তূপ, আর কারণ ছাড়া শুধু একটি নম্বর।");
    expect(within(problem).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "ঘণ্টার পর ঘণ্টা হাতে খাতা দেখা",
      "পরীক্ষক বদলালে নম্বরও বদলায়",
      "নম্বর আছে, কারণ নেই",
    ]);

    const how = region("খাতার স্তূপ থেকে প্রত্যেক শিক্ষার্থীর হাতে মন্তব্য");
    const steps = within(how).getAllByRole("listitem");
    expect(steps.map((s) => within(s).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "রুব্রিক ঠিক করুন",
      "খাতা আপলোড করুন",
      "পাতা পরিষ্কার করা",
      "হাতের লেখা পড়া",
      "কারণসহ নম্বরের প্রস্তাব",
      "আপনি দেখে প্রকাশ করেন",
    ]);
    expect(within(steps[5]).getByText("ধাপ ৬")).toBeInTheDocument();
    expect(
      within(how).getByText("ধাপ ৬ কখনো বাদ যায় না। আপনি অনুমোদন দেওয়ার পরই নম্বর আর মন্তব্য শিক্ষার্থীর কাছে পৌঁছায়।"),
    ).toBeInTheDocument();
  });

  it("shows the live rubric card in Bangla", () => {
    render(<LandingPage lang="bn" />);
    const teachers = region("প্রতিটি নম্বরে শেষ কথা আপনার");
    const card = within(teachers).getByRole("region", { name: "প্রশ্ন ৩-এর নম্বর" });
    expect(card).toHaveAttribute("lang", "bn");
    expect(within(card).getByLabelText("প্রশ্নের মোট নম্বর")).toHaveTextContent("৩.৫/ ৫");
    expect(within(teachers).getByText("এক ট্যাপে যেকোনো নম্বর বদলান। শিক্ষার্থীরা দেখে আপনার দেওয়া নম্বরই।")).toBeInTheDocument();
  });

  it("shows what the student wrote and what Rubrix read, in Bangla", () => {
    render(<LandingPage lang="bn" />);
    const bangla = region("শিক্ষার্থীরা যেভাবে লেখে, সেভাবেই বাংলা পড়ে");
    expect(within(bangla).getByText("শিক্ষার্থী যা লিখেছে")).toBeInTheDocument();
    expect(within(bangla).getByText("Rubrix যা পড়েছে")).toBeInTheDocument();
    expect(within(bangla).getByText("নুসরাত জাহান · পৃষ্ঠা ২, লাইন ২")).toBeInTheDocument();
    expect(within(bangla).getByText(/একটি শব্দ মিলিয়ে নিন:/)).toHaveTextContent(
      "একটি শব্দ মিলিয়ে নিন: “ভরবেগের” পড়ায় ৭১% নিশ্চিত, তাই এটি আগে দেখানো হচ্ছে।",
    );
    expect(within(bangla).getByText("মিশ্র লেখা অক্ষুণ্ণ")).toBeInTheDocument();
  });

  it("names the two student phones in Bangla", () => {
    render(<LandingPage lang="bn" />);
    const students = region("শিক্ষার্থীরা দেখতে পায় নম্বর কোথায় কাটা গেল");
    expect(within(students).getByRole("figure", { name: "ফোনে নুসরাত জাহানের ফল, বাংলায়" })).toBeInTheDocument();
    expect(within(students).getByRole("figure", { name: "ফোনে প্রশ্ন ৩-এ নুসরাত জাহানের জন্য মন্তব্য" })).toBeInTheDocument();
  });

  it("keeps the SDG tags and translates the impact measures", () => {
    render(<LandingPage lang="bn" />);
    const impact = region("শিক্ষার্থীদের জন্য ভালো মন্তব্য, শিক্ষকদের জন্য বাড়তি সময়");
    expect(within(impact).getByRole("heading", { level: 3, name: /শিখনফল/ })).toHaveTextContent("SDG 4.1");
    expect(within(impact).getByRole("heading", { level: 3, name: /শিক্ষক$/ })).toHaveTextContent("SDG 4.c");
    const measures = within(impact).getByRole("list", { name: "যেভাবে আমরা পরিমাপ করব" });
    expect(within(measures).getAllByRole("listitem")).toHaveLength(4);
  });

  it("ends with the demo band and a Bangla footer", () => {
    render(<LandingPage lang="bn" />);
    const cta = region("একটি আসল পরীক্ষায় দেখুন");
    expect(within(cta).getByText(/৪২টি মূল্যায়ন করা খাতাসহ একটি নমুনা পদার্থবিজ্ঞান পরীক্ষা/)).toBeInTheDocument();
    expect(within(cta).getByRole("link", { name: "ডেমো পরীক্ষা খুলুন" })).toHaveAttribute("href", "/teacher/review/");
    expect(within(cta).getByRole("link", { name: "প্রকল্পটি দেখুন" })).toHaveAttribute("href", REPO);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "কীভাবে কাজ করে" })).toHaveAttribute("href", "#how");
    expect(within(footer).getByRole("link", { name: "যোগাযোগ" })).toHaveAttribute("href", `${REPO}/issues`);
    expect(within(footer).getByRole("link", { name: "GitHub" })).toHaveAttribute("href", REPO);
    expect(within(footer).getByText("স্ক্রিনে নমুনা তথ্য দেখানো হয়েছে। সব নাম কাল্পনিক।")).toBeInTheDocument();
  });

  it("leaves none of the English landing copy behind", () => {
    render(<LandingPage lang="bn" />);
    for (const english of [
      "How it works",
      "Try the demo",
      "Sign in",
      "For teachers who mark handwritten exams",
      "The problem",
      "Built for Bangla",
      "Why it matters",
      "See it on a real exam",
      "Screens show sample data. All names are fictional.",
    ]) {
      expect(screen.queryByText(english)).toBeNull();
    }
  });
});
