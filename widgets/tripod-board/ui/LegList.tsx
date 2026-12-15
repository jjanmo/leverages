import type { TripodLeg } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';

const PASS_MARK = { true: '✓', false: '✕', null: '–' } as const;

interface Props {
  legs: TripodLeg[];
}

/** 세 다리 — 방향(250일선) · 공포(VIX10) · 피로도(52주 낙폭) */
const LegList = ({ legs }: Props) => (
  <section className="space-y-2">
    <h3 className="text-[11px] font-semibold text-ink-4 uppercase tracking-widest">세 다리</h3>
    <ul className="divide-y divide-(--c-edge) rounded-xl border border-edge">
      {legs.map((leg) => (
        <li key={leg.key} className="flex items-center gap-3 px-3 py-2.5">
          <span
            className={cn(
              'w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold',
              leg.pass === true && 'bg-green-500/15 text-gain',
              leg.pass === false && 'bg-red-500/15 text-loss',
              leg.pass === null && 'bg-inset text-ink-4'
            )}
          >
            {PASS_MARK[`${leg.pass}`]}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-ink-3">{leg.label}</p>
            <p className="text-[11px] text-ink-4">{leg.threshold}</p>
          </div>
          <span className="text-sm font-semibold tabular-nums text-ink-1">{leg.value}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default LegList;
