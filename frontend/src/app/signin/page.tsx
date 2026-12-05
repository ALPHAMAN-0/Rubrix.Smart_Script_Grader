import type { Metadata } from "next";
import { SignInScreen } from "@/components/signin/SignInScreen";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Try Rubrix as the demo teacher or the demo student. The demo has no accounts and sends nothing.",
};

export default function Page() {
  return <SignInScreen />;
}
