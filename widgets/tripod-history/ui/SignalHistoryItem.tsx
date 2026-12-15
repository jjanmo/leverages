import {
  GRADE_HOLDINGS,
  STATE_STYLE,
  formatHoldings,
  formatIndex,
  type TripodGrade,
  type TripodSignalChange,
  type TripodState,
} from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';

const StateBadge = ({ state }: { state: TripodState }) => (
  <span className={cn('px-1.5 py-0.5 rounded border text-[11px] font-semibold', STATE_STYLE[state].badge)}>
    {state}
  </span>
);

interface Props {
  change: TripodSignalChange & { from: TripodState };
  grade: TripodGrade;
}

const SignalHistoryItem = ({ change, grade }: Props) => {
  const before = formatHoldings(GRADE_HOLDINGS[grade][change.from]);
  const after = formatHoldings(GRADE_HOLDINGS[grade][change.to]);

  return (
    <li className="grid grid-cols-[5.5rem_1fr] sm:grid-cols-[6rem_11rem_1fr_auto] items-center gap-x-3 gap-y-1 px-3 py-2.5">
      <span className="text-xs tabular-nums text-ink-2">{change.date}</span>
      <span className="flex items-center gap-1.5">
        <StateBadge state={change.from} />
        <span className="text-ink-4 text-xs">→</span>
        <StateBadge state={change.to} />
      </span>
      <span className="col-start-2 sm:col-start-auto text-[11px] text-ink-3 truncate">
        {before === after ? '보유 유지' : `${before} → ${after}`}
      </span>
      <span className="col-start-2 sm:col-start-auto text-[11px] tabular-nums text-ink-4 sm:text-right whitespace-nowrap">
        신호 종가 {formatIndex(change.close, 0)} · {change.executionDate ? `체결 ${change.executionDate}` : '다음 거래일 체결'}
      </span>
    </li>
  );
};

export default SignalHistoryItem;
