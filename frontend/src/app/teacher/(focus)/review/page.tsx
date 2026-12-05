// Placeholder: the screen is built from doc/SmartScriptGrader.pen.
import { RubricReviewCard } from "@/components/rubric/RubricReviewCard";
import { ScriptSheet } from "@/components/script/ScriptSheet";

export default function Page() {
  return (
    <div className="grid grid-cols-[1fr_440px] gap-6 p-6">
      <h1 className="sr-only">Nusrat Jahan</h1>
      <div className="mx-auto w-[560px]">
        <ScriptSheet animate />
      </div>
      <RubricReviewCard />
    </div>
  );
}
