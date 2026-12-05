import { AppShell } from "@/components/app/AppShell";

/** Review hides the sidebar behind an icon rail so the script gets the room. */
export default function FocusLayout({ children }: { children: React.ReactNode }) {
  return <AppShell mode="focus">{children}</AppShell>;
}
