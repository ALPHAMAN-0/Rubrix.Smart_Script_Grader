import type { Metadata } from "next";
import { ReviewScreen } from "@/components/review/ReviewScreen";

export const metadata: Metadata = {
  title: "Script review: Nusrat Jahan",
};

export default function Page() {
  return <ReviewScreen />;
}
