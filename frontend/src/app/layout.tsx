import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

const description =
  "Rubrix reads handwritten Bangla and English answer scripts, marks them against the teacher's own rubric and explains every mark. The teacher approves every grade.";

export const metadata: Metadata = {
  metadataBase: new URL("https://rubrix-smart-script-grader.vercel.app"),
  title: { default: "Rubrix: handwritten scripts, marked with reasons", template: "%s · Rubrix" },
  description,
  applicationName: "Rubrix",
  openGraph: {
    title: "Rubrix: handwritten scripts, marked with reasons",
    description,
    siteName: "Rubrix",
    type: "website",
    locale: "en_GB",
  },
  twitter: { card: "summary", title: "Rubrix: handwritten scripts, marked with reasons", description },
};

export const viewport: Viewport = {
  themeColor: "#0e1b3d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-palette="colorful" className={fontVariables}>
      <body className="min-h-dvh bg-surface font-ui text-ink">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
