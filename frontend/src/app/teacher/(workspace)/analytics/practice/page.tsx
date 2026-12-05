import type { Metadata } from "next";
import { PracticeSetsScreen } from "@/components/practice-sets/PracticeSetsScreen";

export const metadata: Metadata = { title: "Practice sets" };

export default function PracticeSetsPage() {
  return <PracticeSetsScreen />;
}
