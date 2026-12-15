import { STATE_STYLE, formatIndex, formatSignedPct, type TripodChartPoint } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';
import { LINE_COLOR } from './chart-config';

interface Props {
  point: TripodChartPoint;
}

/** 크로스헤어 위치(없으면 최신)의 값 — 원본 차트의 선 색과 맞춘다 */
const ChartLegend = ({ point }: Props) => {
  const items = [
    { label: '250일선', value: formatIndex(point.ma, 0), color: LINE_COLOR.ma },
    { label: '감속선', value: formatIndex(point.slowLine, 0), color: LINE_COLOR.slow },
    { label: '하락선', value: formatIndex(point.lowerLine, 0), color: LINE_COLOR.lower },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-3 tabular-nums">
      <span className="text-ink-2 font-medium">{point.date}</span>
      <span className={cn('px-1.5 py-0.5 rounded border font-semibold', STATE_STYLE[point.state].badge)}>
        {point.state}
      </span>
      <span>
        종가 <b className="text-ink-1 font-semibold">{formatIndex(point.close)}</b>
      </span>
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-1">
          <span className="w-2.5 h-0.5 rounded" style={{ backgroundColor: it.color }} />
          {it.label} {it.value}
        </span>
      ))}
      <span>VIX10 {point.vix10.toFixed(2)}</span>
      <span>52주 낙폭 {formatSignedPct(point.drawdown)}</span>
    </div>
  );
};

export default ChartLegend;
