'use client';

import {
  GRADE_HOLDINGS,
  STATE_STYLE,
  calcLeverage,
  formatHoldings,
  formatIndex,
  useTripodGrade,
  type TripodSnapshot,
} from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';
import GradeSelector from './GradeSelector';
import StateStepper from './StateStepper';
import LegList from './LegList';
import TargetList from './TargetList';

interface Props {
  snapshot: TripodSnapshot;
}

const TripodStatusBoard = ({ snapshot }: Props) => {
  const [grade, setGrade] = useTripodGrade();
  const { point, legs, targets, stateSince, isProvisional } = snapshot;
  const holdings = GRADE_HOLDINGS[grade][point.state];

  return (
    <section className="rounded-2xl bg-card border border-edge p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-ink-4 uppercase tracking-widest">현재 상태</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('px-3 py-1 rounded-lg border text-lg font-bold', STATE_STYLE[point.state].badge)}>
              {point.state}
            </span>
            {isProvisional && (
              <span className="text-[11px] px-2 py-0.5 rounded-full border border-edge-hi text-ink-3">
                장중 잠정 판정
              </span>
            )}
          </div>
          <p className="text-xs text-ink-3">
            {stateSince} 신호부터 유지 · NDX {formatIndex(point.close)}{' '}
            <span className="text-ink-4">({point.date} {isProvisional ? '현재가' : '종가'})</span>
          </p>
        </div>
        <GradeSelector grade={grade} onChange={setGrade} />
      </div>

      <StateStepper current={point.state} />

      <div className="rounded-xl bg-inset border border-edge px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-ink-4">보유 ({grade})</p>
          <p className="text-xl font-bold text-ink-1">{formatHoldings(holdings)}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-ink-4">계좌 배수</p>
          <p className="text-xl font-bold tabular-nums text-ink-1">{calcLeverage(holdings).toFixed(1)}배</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <LegList legs={legs} />
        <TargetList targets={targets} />
      </div>

      <p className="text-[11px] text-ink-4 leading-relaxed">
        신호는 종가에 확정되고, 상태가 바뀌면 다음 거래일 종가에 계좌 전체를 새 비중으로 교체합니다. 상태가 그대로면
        아무것도 하지 않습니다.
        {isProvisional && ' 지금은 장중이라 현재가로 잠정 판정한 결과이며, 종가가 나와야 확정됩니다.'}
      </p>
    </section>
  );
};

export default TripodStatusBoard;
