import { STATE_STYLE, formatIndex, formatSignedPct, type TripodTarget } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';

interface Props {
  targets: TripodTarget[];
}

/** 다음 상태까지 남은 거리 — 원본 현황판의 "○○까지" 줄 */
const TargetList = ({ targets }: Props) => (
  <section className="space-y-2">
    <h3 className="text-[11px] font-semibold text-ink-4 uppercase tracking-widest">다음 단계까지</h3>
    <ul className="divide-y divide-(--c-edge) rounded-xl border border-edge">
      {targets.map((t) => (
        <li key={t.state} className="flex items-center gap-3 px-3 py-2.5">
          <span className={cn('w-2 h-2 shrink-0 rounded-full', STATE_STYLE[t.state].dot)} />
          <p className={cn('text-xs font-semibold w-24 shrink-0', STATE_STYLE[t.state].text)}>{t.state}까지</p>
          <div className="min-w-0 flex-1 text-right">
            {t.price !== null && t.pct !== null && (
              <p className="text-sm font-semibold tabular-nums text-ink-1">
                {formatIndex(t.price, 0)}{' '}
                <span className="text-xs font-normal text-ink-3">({formatSignedPct(t.pct, 1)})</span>
              </p>
            )}
            {t.vixCondition && <p className="text-[11px] text-ink-3">{t.vixCondition}</p>}
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default TargetList;
