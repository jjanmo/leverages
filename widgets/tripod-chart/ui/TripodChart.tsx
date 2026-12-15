'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { STATE_HEX, TRIPOD_STATES, type TripodChartPoint } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';
import { RANGE_OPTIONS, type RangeKey } from './chart-config';
import { useTripodChart } from './useTripodChart';
import ChartLegend from './ChartLegend';

interface Props {
  points: TripodChartPoint[];
}

const TripodChart = ({ points }: Props) => {
  const { resolvedTheme } = useTheme();
  const [range, setRange] = useState<RangeKey>('1Y');
  const { containerRef, hoverIndex } = useTripodChart(points, resolvedTheme !== 'light', range);
  const point = points[hoverIndex ?? points.length - 1];

  return (
    <section className="rounded-2xl bg-card border border-edge p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink-1">NDX 일봉 · 신호 차트</h3>
        <div className="inline-flex rounded-lg bg-tab-bar p-0.5 border border-edge">
          {RANGE_OPTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={cn(
                'px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer',
                r.key === range ? 'bg-tab-active text-ink-1 font-semibold shadow-sm' : 'text-ink-3 hover:text-ink-1'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <ChartLegend point={point} />
      <div ref={containerRef} className="h-[380px] sm:h-[460px] -mx-1" />

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-4">
        {TRIPOD_STATES.map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: STATE_HEX[s] }} />
            {s}
          </span>
        ))}
        <span>▲ 최대 배수 전환 · ● 감속 전환 · ▼ 현금 전환 — 체결은 신호 다음 거래일 종가</span>
      </div>
    </section>
  );
};

export default TripodChart;
