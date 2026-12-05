import type { Metadata } from "next";
import { ReleaseScreen } from "@/components/release/ReleaseScreen";

export const metadata: Metadata = { title: "Review & release" };

export default function Page() {
  return <ReleaseScreen />;
}
