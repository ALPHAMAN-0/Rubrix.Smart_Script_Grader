import { CircleCheck, FilePen, Send, type LucideIcon } from "lucide-react";
import { ToneBadge, type Tone } from "@/components/dashboard/ToneBadge";
import type { SetStatus } from "@/data/practice-sets";

const LOOK: Record<SetStatus, { tone: Tone; icon: LucideIcon; words: string }> = {
  draft: { tone: "neutral", icon: FilePen, words: "Draft" },
  approved: { tone: "ok", icon: CircleCheck, words: "Approved" },
  sent: { tone: "sky", icon: Send, words: "Sent" },
};

/** Draft, Approved or Sent: always an icon and a word. */
export function SetStatusBadge({ status, className }: { status: SetStatus; className?: string }) {
  const { tone, icon, words } = LOOK[status];
  return (
    <ToneBadge tone={tone} icon={icon} className={className}>
      {words}
    </ToneBadge>
  );
}
