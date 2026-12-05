import { Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { teacher } from "@/data/demo";
import { DEMO_NOW } from "@/data/dashboard";
import { formatDayDate, greetingFor } from "@/lib/dates";
import { ExamsCard } from "./ExamsCard";
import { ReviewQueueCard } from "./ReviewQueueCard";
import { ClassSnapshot, NeedsYourEyes } from "./SideCards";

function DashboardHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex flex-col gap-0.5">
        <p className="text-[13px] leading-[18px] text-muted">{formatDayDate(DEMO_NOW)}</p>
        <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[32px] md:leading-[38px]">
          {`${greetingFor(DEMO_NOW)}, ${teacher.firstName}`}
        </h1>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" icon={Upload} href="/teacher/upload/">
          Upload scripts
        </Button>
        <Button icon={Plus} href="/teacher/exams/new/">
          New exam
        </Button>
      </div>
    </header>
  );
}

/** 02 Teacher Dashboard. The side cards sit beside the exams once there is room for both. */
export function DashboardScreen() {
  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader />
      <ReviewQueueCard />
      <div className="grid items-start gap-6 min-[1360px]:grid-cols-[minmax(0,1fr)_340px]">
        <ExamsCard />
        <div className="grid items-start gap-6 lg:max-[1359px]:grid-cols-2">
          <NeedsYourEyes />
          <ClassSnapshot />
        </div>
      </div>
    </div>
  );
}
