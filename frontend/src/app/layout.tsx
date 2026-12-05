import type { Metadata, Viewport } from "next";
import { PALETTE_SCRIPT } from "@/lib/settings";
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
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Rubrix: handwritten scripts, marked with reasons." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rubrix: handwritten scripts, marked with reasons",
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1b3d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The palette script may switch data-palette before React hydrates.
    <html lang="en" data-palette="colorful" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PALETTE_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-surface font-ui text-ink">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
