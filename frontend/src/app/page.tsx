import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { LANDING_ALTERNATES } from "@/data/landing";

export const metadata: Metadata = {
  title: { absolute: "Rubrix: handwritten scripts, marked with reasons" },
  alternates: LANDING_ALTERNATES,
};

export default function Page() {
  return <LandingPage />;
}
