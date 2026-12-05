import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { BN_META, LANDING_ALTERNATES } from "@/data/landing";

export const metadata: Metadata = {
  title: { absolute: BN_META.title },
  description: BN_META.description,
  alternates: LANDING_ALTERNATES,
  openGraph: {
    title: BN_META.title,
    description: BN_META.description,
    siteName: "Rubrix",
    type: "website",
    locale: "bn_BD",
  },
  twitter: { card: "summary", title: BN_META.title, description: BN_META.description },
};

/** The landing page in Bangla. The root layout keeps <html lang="en">, so LandingPage marks its landmarks lang="bn". */
export default function Page() {
  return <LandingPage lang="bn" />;
}
