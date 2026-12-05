import { FULL_MARKS, examHistory, type RosterStudent } from "@/data/students";
import { cn } from "@/lib/cn";

/**
 * The student's share of the marks in each exam this year as bars, with the class average
 * as a line across each bar. The drawing is hidden from screen readers; the table says the same.
 */
export function HistoryChart({ student }: { student: RosterStudent }) {
  const history = examHistory(student);
  const first = student.name.split(" ")[0];
  const last = history.length - 1;

  return (
    <figure className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[15px] leading-5 font-semibold text-ink">Exam history</h3>
          <p className="text-xs leading-4 text-muted">Share of the marks in each exam this year</p>
        </div>
        <div aria-hidden="true" className="flex items-center gap-3 text-xs leading-4 text-ink-2">
          <span className="flex items-center gap-[5px]">
            <span className="size-2.5 rounded-[2px] bg-sky" />
            {first}
          </span>
          <span className="flex items-center gap-[5px]">
            <span className="h-0.5 w-3 bg-ink-2" />
            Class average
          </span>
        </div>
      </div>

      <div aria-hidden="true" className="flex flex-col gap-2.5">
        <div className="relative flex h-[132px] border-b border-line-strong pt-5">
          {history.map((point, i) => (
            <div key={point.exam} className="relative flex flex-1 justify-center">
              <div className="relative h-full w-8">
                <span
                  className={cn("absolute inset-x-0 bottom-0 rounded-t-[4px]", i === last ? "bg-ballpoint" : "bg-sky")}
                  style={{ height: `${point.percent}%` }}
                />
                <span className="absolute -inset-x-2 h-0.5 bg-ink-2" style={{ bottom: `calc(${point.classPercent}% - 1px)` }} />
                {/* Above the bar or the class line, whichever is higher, so the two never collide. */}
                <span
                  className="absolute left-1/2 w-12 -translate-x-1/2 text-center text-xs leading-4 font-semibold text-ink"
                  style={{ bottom: `calc(${Math.max(point.percent, point.classPercent)}% + 4px)` }}
                >
                  {point.percent}%
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex">
          {history.map((point, i) => (
            <span
              key={point.exam}
              className={cn("flex-1 text-center text-xs leading-4", i === last ? "font-semibold text-ink" : "text-muted")}
            >
              {point.exam}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>{`${student.name}'s marks in each exam, with the class average`}</caption>
        <thead>
          <tr>
            <th scope="col">Exam</th>
            <th scope="col">Marks</th>
            <th scope="col">Share</th>
            <th scope="col">Class average</th>
          </tr>
        </thead>
        <tbody>
          {history.map((point) => (
            <tr key={point.exam}>
              <th scope="row">{point.exam}</th>
              <td>{`${point.score} / ${FULL_MARKS}`}</td>
              <td>{point.percent}%</td>
              <td>{point.classPercent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
