import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewRoute } from "@/components/review/ReviewRoute";
import { ReviewScreen } from "@/components/review/ReviewScreen";

export const metadata: Metadata = {
  title: "Script review: Nusrat Jahan",
};

// The static page opens question 3; `?q=N` opens question N once the page loads.
export default function Page() {
  return (
    <Suspense fallback={<ReviewScreen />}>
      <ReviewRoute />
    </Suspense>
  );
}
