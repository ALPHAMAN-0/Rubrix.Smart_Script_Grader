import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "ফলাফল", template: "%s · Rubrix" } };

/** The student screens are phone-first: one 390px column, centred on larger screens. */
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="bn" className="min-h-dvh bg-canvas md:bg-sunken md:py-10">
      <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-canvas md:min-h-0 md:overflow-hidden md:rounded-[28px] md:shadow-float">
        {children}
      </div>
    </div>
  );
}
