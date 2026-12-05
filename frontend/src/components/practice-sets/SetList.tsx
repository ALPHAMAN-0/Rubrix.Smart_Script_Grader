import { Users } from "lucide-react";
import type { PracticeSetDraft, SetStatus } from "@/data/practice-sets";
import { SHORT_TOPIC } from "@/data/practice-sets";
import { formatRoll } from "@/data/upload";
import { cn } from "@/lib/cn";
import { SetStatusBadge } from "./SetStatusBadge";

function subFor(set: PracticeSetDraft): string {
  const topics = set.topics.map((topic) => SHORT_TOPIC[topic]).join(", ");
  return set.kind === "class" ? `${set.students} students · ${topics}` : `${formatRoll(set.roll)} · ${topics}`;
}

function SetItem({
  set,
  status,
  selected,
  onSelect,
}: {
  set: PracticeSetDraft;
  status: SetStatus;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-current={selected ? "true" : undefined}
        onClick={onSelect}
        className={cn(
          "flex w-full items-center gap-3 border-t border-line py-3 pr-4 pl-[18px] text-left transition-colors focus-visible:-outline-offset-2",
          selected ? "bg-sky-soft shadow-[inset_3px_0_0_var(--color-sky)]" : "hover:bg-canvas",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-ink-2",
            selected ? "bg-surface" : "bg-sunken",
          )}
        >
          {set.initials ?? <Users size={16} strokeWidth={2} />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm leading-[19px] font-semibold text-ink">{set.name}</span>
          <span className="text-xs leading-4 text-muted">{subFor(set)}</span>
        </span>
        <SetStatusBadge status={status} className="shrink-0" />
      </button>
    </li>
  );
}

/** The six sets to check, grouped as on analytics: the students first, then the class. */
export function SetList({
  sets,
  statusOf,
  selectedId,
  onSelect,
}: {
  sets: readonly PracticeSetDraft[];
  statusOf: (id: string) => SetStatus;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const groups = [
    { title: "Students who need support", sets: sets.filter((set) => set.kind === "student") },
    { title: "Whole class", sets: sets.filter((set) => set.kind === "class") },
  ];
  return (
    <nav aria-label="Practice sets to check" className="overflow-hidden rounded-[12px] bg-surface pb-2 ring-1 ring-line ring-inset lg:self-start">
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="px-[18px] pt-3.5 pb-2 text-xs leading-4 font-semibold text-muted">{group.title}</h2>
          <ul>
            {group.sets.map((set) => (
              <SetItem
                key={set.id}
                set={set}
                status={statusOf(set.id)}
                selected={set.id === selectedId}
                onSelect={() => onSelect(set.id)}
              />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
