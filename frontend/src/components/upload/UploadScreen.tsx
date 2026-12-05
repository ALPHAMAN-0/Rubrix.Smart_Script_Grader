import { Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { sectionA } from "@/data/demo";
import { readyCount, studentsUploaded, uploadCrumb } from "@/data/upload";
import { BatchTable } from "./BatchTable";
import { CleanupPreview } from "./CleanupPreview";
import { Dropzone } from "./Dropzone";
import { PhoneUploadCard } from "./PhoneUploadCard";

function UploadHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex flex-col gap-0.5">
        <p className="text-[13px] leading-[18px] text-muted">{uploadCrumb}</p>
        <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[30px] md:leading-9">Upload answer scripts</h1>
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <p className="text-[13px] leading-[17px] text-muted">
          {studentsUploaded} of {sectionA.students} students uploaded
        </p>
        <Button icon={Play} href="/teacher/review/">
          Mark the {readyCount} ready scripts
        </Button>
      </div>
    </header>
  );
}

/** 04 Upload Scripts. The side cards sit beside the main ones once there is room for both. */
export function UploadScreen() {
  return (
    <div className="flex flex-col gap-[22px]">
      <UploadHeader />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Dropzone />
        <PhoneUploadCard />
      </div>
      <div className="grid items-start gap-5 min-[1360px]:grid-cols-[minmax(0,1fr)_300px]">
        <BatchTable />
        <CleanupPreview />
      </div>
    </div>
  );
}
