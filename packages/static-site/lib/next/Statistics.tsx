import "./statistics.less";
import {
  DailyStatsMap,
  makeSummaryStats,
  type SummaryStats,
  useResults,
} from "@keybr/result";
import { ResultLoader } from "@keybr/result-loader";
import { formatDuration } from "@keybr/widget";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { getShellStrings } from "../strings.ts";
import { DeskSheet } from "./DeskPages.tsx";

export function Statistics() {
  const strings = getShellStrings(useIntl().locale);
  return (
    <DeskSheet title={strings.statistics}>
      <ResultLoader>
        <Overview />
      </ResultLoader>
    </DeskSheet>
  );
}

function Overview() {
  const { results } = useResults();
  const { locale, formatDate, formatNumber } = useIntl();
  const strings = getShellStrings(locale);
  if (!results.length) {
    return (
      <>
        <p>{strings.emptyStats}</p>
        <div className="nx-related">
          <Link to="/books/pick">{strings.chooseText}</Link>
        </div>
      </>
    );
  }
  const daily = new DailyStatsMap(results);
  const week = Array.from({ length: 7 }, (_, i) =>
    daily.get(daily.today.date.minusDays(6 - i)),
  );
  const max = Math.max(1, ...week.map(({ stats }) => stats.time));
  return (
    <>
      <Summary title={strings.today} stats={daily.today.stats} />
      <section>
        <h2>
          {strings.practiceTime} · {strings.week}
        </h2>
        <ol className="nx-week">
          {week.map(({ date, stats }) => (
            <li key={date.value}>
              <span title={formatDuration(stats.time)}>
                {stats.time
                  ? formatDuration(stats.time).replace(/^00:/, "")
                  : "–"}
              </span>
              <div aria-hidden="true">
                <div style={{ height: `${(100 * stats.time) / max}%` }} />
              </div>
              <time
                dateTime={date.value}
                title={
                  locale === "la" ? date.value : formatDate(date.timeStamp)
                }
              >
                {locale === "la"
                  ? ["Lun.", "Mart.", "Merc.", "Iov.", "Ven.", "Sat.", "Sol."][
                      date.dayOfWeek - 1
                    ]
                  : formatDate(date.timeStamp, { weekday: "short" })}
              </time>
            </li>
          ))}
        </ol>
      </section>
      <Summary title={strings.allTime} stats={makeSummaryStats(results)} />
      <p>
        {strings.daysPracticed}: {formatNumber([...daily].length)}
      </p>
    </>
  );
}

function Summary({ title, stats }: { title: string; stats: SummaryStats }) {
  const { locale, formatNumber } = useIntl();
  const strings = getShellStrings(locale);
  return (
    <section>
      <h2>{title}</h2>
      <dl className="nx-totals">
        <div>
          <dt>{strings.passages}</dt>
          <dd>{formatNumber(stats.count)}</dd>
        </div>
        <div>
          <dt>{strings.practiceTime}</dt>
          <dd>{formatDuration(stats.time)}</dd>
        </div>
        <div>
          <dt>{strings.accuracy}</dt>
          <dd>
            {stats.count
              ? formatNumber(stats.accuracy.avg, {
                  style: "percent",
                  maximumFractionDigits: 1,
                })
              : "–"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
