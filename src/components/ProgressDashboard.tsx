import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ProgressHistory } from '../types/vocab';
import type { StatusCounts } from './Sidebar';
import { useI18n } from '../i18n/LocaleContext';

type TrendRange = '7d' | '30d' | 'all';

const CHARTS_OPEN_KEY = 'kindle-vocab-charts-open';

function getInitialChartsOpen(): boolean {
  try {
    const saved = localStorage.getItem(CHARTS_OPEN_KEY);
    if (saved === 'false') return false;
    if (saved === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

function formatShortDate(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[1]}/${parts[2]}`;
}

interface ChartPoint {
  key: string;
  label: string;
  mastered: number;
}

interface ProgressDashboardProps {
  /** Overall counts (all books/languages, excluding hidden) */
  overallCounts: StatusCounts;
  /** Counts scoped to current book/language filter (for Donut chart) */
  scopedCounts: { learning: number; mastered: number; total: number };
  /** Display label for Donut scope (undefined = overall) */
  scopeLabel?: string;
  /** Chronological daily progress snapshots */
  progressHistory: ProgressHistory;
  /** Positive delta of mastered words gained today */
  todayDelta: number;
}

export function ProgressDashboard({
  overallCounts,
  scopedCounts,
  scopeLabel,
  progressHistory,
  todayDelta,
}: ProgressDashboardProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState<boolean>(getInitialChartsOpen);
  const [range, setRange] = useState<TrendRange>('7d');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CHARTS_OPEN_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Donut calculations (scoped to active book/language filter)
  const scopedPct =
    scopedCounts.total > 0
      ? Math.round((scopedCounts.mastered / scopedCounts.total) * 100)
      : 0;
  const donutRadius = 38;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutOffset =
    scopedCounts.total > 0
      ? donutCirc * (1 - scopedCounts.mastered / scopedCounts.total)
      : donutCirc;

  // Overall progress bar percentage
  const overallPct =
    overallCounts.all > 0
      ? Math.round((overallCounts.mastered / overallCounts.all) * 100)
      : 0;

  // Build trend chart series
  const { series, rangeDelta, isSingleDayNoDelta } = useMemo(() => {
    const keys = Object.keys(progressHistory).sort();
    if (keys.length === 0) {
      return { series: [] as ChartPoint[], rangeDelta: 0, isSingleDayNoDelta: true };
    }

    let slicedKeys = keys;
    if (range === '7d') {
      slicedKeys = keys.slice(-7);
    } else if (range === '30d') {
      slicedKeys = keys.slice(-30);
    }

    if (slicedKeys.length === 1) {
      const onlyKey = slicedKeys[0];
      const entry = progressHistory[onlyKey];
      const baseline = entry.baselineMastered ?? entry.mastered;
      if (entry.mastered > baseline) {
        return {
          series: [
            { key: `${onlyKey}-start`, label: formatShortDate(onlyKey), mastered: baseline },
            { key: onlyKey, label: formatShortDate(onlyKey), mastered: entry.mastered },
          ],
          rangeDelta: entry.mastered - baseline,
          isSingleDayNoDelta: false,
        };
      }
      return {
        series: [
          { key: onlyKey, label: formatShortDate(onlyKey), mastered: entry.mastered },
        ],
        rangeDelta: 0,
        isSingleDayNoDelta: true,
      };
    }

    const pts: ChartPoint[] = slicedKeys.map((k) => ({
      key: k,
      label: formatShortDate(k),
      mastered: progressHistory[k].mastered,
    }));
    const delta = pts[pts.length - 1].mastered - pts[0].mastered;
    return { series: pts, rangeDelta: delta, isSingleDayNoDelta: false };
  }, [progressHistory, range]);

  const rangeDesc =
    range === '7d' ? t.range7dDesc : range === '30d' ? t.range30dDesc : t.rangeAllDesc;

  // SVG chart geometry
  const W = 320;
  const H = 98;
  const padL = 28;
  const padR = 14;
  const padT = 16;
  const padB = 20;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const chartGeometry = useMemo(() => {
    if (series.length === 0) return null;
    const values = series.map((p) => p.mastered);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const padding = Math.max(2, Math.ceil((rawMax - rawMin) * 0.25));
    const minV = Math.max(0, rawMin - padding);
    const maxV = Math.max(minV + 2, rawMax + padding);
    const span = maxV - minV;

    const coords = series.map((pt, i) => ({
      ...pt,
      x:
        series.length === 1
          ? padL + plotW / 2
          : padL + (i / (series.length - 1)) * plotW,
      y: padT + plotH - ((pt.mastered - minV) / span) * plotH,
    }));

    const linePath = coords
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length >= 2
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
        : '';

    return {
      coords,
      linePath,
      areaPath,
      minV,
      maxV,
      midV: Math.round((minV + maxV) / 2),
    };
  }, [series, plotW, plotH]);

  const clampedActiveIdx =
    chartGeometry && activeIndex !== null && activeIndex < chartGeometry.coords.length
      ? activeIndex
      : chartGeometry
        ? chartGeometry.coords.length - 1
        : null;

  const activePoint =
    chartGeometry && clampedActiveIdx !== null
      ? chartGeometry.coords[clampedActiveIdx]
      : null;

  const labelStep =
    series.length > 14 ? Math.ceil(series.length / 5) : series.length > 7 ? 3 : 2;

  return (
    <section className="space-y-3">
      {/* Compact Summary Card with thin progress bar + collapsible toggle */}
      <div className="kv-surface border rounded-xl p-3 sm:p-3.5 space-y-2.5">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div>
            <div className="text-xs kv-muted">{t.totalWords}</div>
            <div className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
              {overallCounts.all}
            </div>
          </div>
          <div>
            <div className="text-xs kv-muted flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--kv-chart-amber)' }}
              />
              <span>{t.statusLearning}</span>
            </div>
            <div className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
              {overallCounts.learning}
            </div>
          </div>
          <div>
            <div className="text-xs kv-muted flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--kv-chart-emerald)' }}
              />
              <span>{t.statusMastered}</span>
            </div>
            <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
              <span className="text-lg sm:text-xl font-bold tabular-nums">
                {overallCounts.mastered}
              </span>
              {todayDelta > 0 && (
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full kv-pill-mastered tabular-nums">
                  {t.todayDelta(todayDelta)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Slim progress bar + collapse toggle */}
        <div className="flex items-center gap-3 pt-0.5">
          <div
            className="flex-1 h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--kv-surface-2)' }}
            aria-label={`${overallPct}%`}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${overallPct}%`,
                backgroundColor: 'var(--kv-chart-emerald)',
              }}
            />
          </div>
          <button
            type="button"
            onClick={toggleExpanded}
            className="inline-flex items-center gap-1 text-xs font-medium kv-muted hover:opacity-80 transition shrink-0 py-0.5"
            aria-expanded={expanded}
          >
            <span>{expanded ? t.collapseCharts : t.expandCharts}</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Charts Panel */}
      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Left: Donut Chart (linked to Book / Language filters) */}
          <div className="md:col-span-5 kv-surface border rounded-xl p-4 flex items-center gap-4">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r={donutRadius}
                  fill="none"
                  stroke={
                    scopedCounts.total > 0
                      ? 'var(--kv-chart-amber)'
                      : 'var(--kv-border)'
                  }
                  strokeOpacity={scopedCounts.total > 0 ? 0.35 : 0.7}
                  strokeWidth="12"
                />
                {scopedCounts.mastered > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={donutRadius}
                    fill="none"
                    stroke="var(--kv-chart-emerald)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={donutCirc.toFixed(2)}
                    strokeDashoffset={donutOffset.toFixed(2)}
                    style={{
                      transition: 'stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
                <span className="text-base sm:text-lg font-bold tabular-nums leading-none">
                  {scopedPct}%
                </span>
                <span className="text-xs kv-muted mt-0.5 leading-tight">
                  {t.masteryRateLabel}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs min-w-0 flex-1">
              <div>
                <div className="font-semibold text-sm">{t.masteryRatioTitle}</div>
                <div
                  className="text-xs kv-muted truncate mt-0.5"
                  title={scopeLabel || t.allScopeLabel}
                >
                  {scopeLabel || t.allScopeLabel}
                </div>
              </div>
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 kv-muted">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--kv-chart-emerald)' }}
                    />
                    <span>{t.statusMastered}</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {scopedCounts.mastered}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 kv-muted">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--kv-chart-amber)' }}
                    />
                    <span>{t.statusLearning}</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {scopedCounts.learning}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Mastered Cumulative Trend Area Chart */}
          <div className="md:col-span-7 kv-surface border rounded-xl p-4 flex flex-col justify-between gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.trendTitle}</div>
                <div className="text-xs kv-muted mt-0.5">
                  {isSingleDayNoDelta
                    ? t.trendFirstDayHint
                    : t.trendRangeDelta(rangeDesc, rangeDelta)}
                </div>
              </div>

              <div className="inline-flex rounded-lg border kv-border p-0.5 kv-surface-2 text-xs shrink-0">
                {(
                  [
                    { key: '7d', label: t.range7d },
                    { key: '30d', label: t.range30d },
                    { key: 'all', label: t.rangeAll },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setRange(opt.key);
                      setActiveIndex(null);
                    }}
                    className={`px-2 py-0.5 rounded-md font-medium transition whitespace-nowrap ${
                      range === opt.key ? 'kv-surface shadow-sm' : 'kv-muted hover:opacity-80'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {chartGeometry && (
              <div className="w-full">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-24 sm:h-28 overflow-visible"
                  role="img"
                  aria-label={t.trendTitle}
                >
                  <defs>
                    <linearGradient id="kvMasteredAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="var(--kv-chart-emerald)"
                        stopOpacity="0.3"
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--kv-chart-emerald)"
                        stopOpacity="0.02"
                      />
                    </linearGradient>
                  </defs>

                  {/* Gridlines */}
                  <line
                    x1={padL}
                    y1={padT}
                    x2={W - padR}
                    y2={padT}
                    stroke="var(--kv-chart-grid)"
                    strokeDasharray="2 3"
                  />
                  <line
                    x1={padL}
                    y1={padT + plotH / 2}
                    x2={W - padR}
                    y2={padT + plotH / 2}
                    stroke="var(--kv-chart-grid)"
                    strokeDasharray="2 3"
                  />
                  <line
                    x1={padL}
                    y1={padT + plotH}
                    x2={W - padR}
                    y2={padT + plotH}
                    stroke="var(--kv-chart-grid)"
                  />

                  {/* Y-axis labels */}
                  <text
                    x={padL - 5}
                    y={padT + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--kv-muted)"
                  >
                    {chartGeometry.maxV}
                  </text>
                  <text
                    x={padL - 5}
                    y={padT + plotH / 2 + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--kv-muted)"
                  >
                    {chartGeometry.midV}
                  </text>

                  {/* Area & Line */}
                  {chartGeometry.areaPath && (
                    <path d={chartGeometry.areaPath} fill="url(#kvMasteredAreaGrad)" />
                  )}
                  {chartGeometry.coords.length >= 2 && (
                    <path
                      d={chartGeometry.linePath}
                      fill="none"
                      stroke="var(--kv-chart-emerald)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data Points & X-axis labels */}
                  {chartGeometry.coords.map((pt, idx) => {
                    const isActive = idx === clampedActiveIdx;
                    const showXLabel =
                      chartGeometry.coords.length <= 2 ||
                      idx === 0 ||
                      idx === chartGeometry.coords.length - 1 ||
                      idx % labelStep === 0;
                    return (
                      <g key={pt.key}>
                        {showXLabel && (
                          <text
                            x={pt.x}
                            y={H - 3}
                            textAnchor="middle"
                            fontSize="11"
                            fill="var(--kv-muted)"
                          >
                            {pt.label}
                          </text>
                        )}
                        {/* Invisible larger tap target for mobile */}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={12}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => setActiveIndex(idx)}
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 4.5 : 3}
                          fill="var(--kv-surface)"
                          stroke="var(--kv-chart-emerald)"
                          strokeWidth="2"
                          className="pointer-events-none"
                        />
                      </g>
                    );
                  })}

                  {/* Active point value callout */}
                  {activePoint && (
                    <text
                      x={Math.min(W - 36, Math.max(padL + 22, activePoint.x))}
                      y={Math.max(11, activePoint.y - 9)}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="var(--kv-chart-emerald)"
                    >
                      {isSingleDayNoDelta
                        ? t.trendSinglePointLabel(activePoint.mastered)
                        : `${activePoint.label} · ${activePoint.mastered}`}
                    </text>
                  )}
                </svg>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
