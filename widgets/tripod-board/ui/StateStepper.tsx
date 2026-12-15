import { TRIPOD_STATES, STATE_STYLE, type TripodState } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';

interface Props {
  current: TripodState;
}

/** 네 상태 중 현재 위치 — 원본 현황판의 "단계" 줄 */
const StateStepper = ({ current }: Props) => (
  <ol className="grid grid-cols-4 gap-1.5">
    {TRIPOD_STATES.map((s) => {
      const active = s === current;
      return (
        <li
          key={s}
          aria-current={active ? 'step' : undefined}
          className={cn(
            'rounded-lg border px-2 py-2 text-center transition-colors',
            active ? STATE_STYLE[s].badge : 'border-edge text-ink-4'
          )}
        >
          <p className={cn('text-[11px] sm:text-xs tracking-wide', active ? 'font-bold' : 'font-medium')}>{s}</p>
          <p className="text-[10px] mt-0.5 opacity-80">{STATE_STYLE[s].label}</p>
        </li>
      );
    })}
  </ol>
);

export default StateStepper;
