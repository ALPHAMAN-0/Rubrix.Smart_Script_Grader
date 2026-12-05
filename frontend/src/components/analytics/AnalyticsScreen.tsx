import { AnalyticsOverview } from "./AnalyticsOverview";
import { ImpactPanel } from "./ImpactPanel";
import { ScoreHistogram } from "./ScoreHistogram";
import { SupportTable } from "./SupportTable";
import { TopicsCard } from "./TopicsCard";
import { TrendChart } from "./TrendChart";

// Two cards per row; the second column keeps the design's 420px from 1280px.
const PAIR = "xl:grid-cols-[minmax(0,1fr)_420px]";

/** 06 Class Analytics: how Section B did in the Annual exam, and who needs help. */
export function AnalyticsScreen() {
  return (
    <div className="flex flex-col gap-6">
      <AnalyticsOverview />
      <div className={`grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] ${PAIR}`}>
        <TopicsCard />
        <ScoreHistogram />
      </div>
      {/* The four impact tiles need ~320px; below 1280px they sit in a row under the line chart. */}
      <div className={`grid gap-6 ${PAIR}`}>
        <TrendChart />
        <ImpactPanel />
      </div>
      <SupportTable />
    </div>
  );
}
