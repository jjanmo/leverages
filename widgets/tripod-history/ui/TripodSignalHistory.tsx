'use client';

import { useState } from 'react';
import { useTripodGrade, type TripodResult, type TripodSignalChange, type TripodState } from '@/entities/tripod';
import SignalHistoryItem from './SignalHistoryItem';

const PAGE_SIZE = 10;

interface Props {
  changes: TripodSignalChange[];
  stats: TripodResult['stats'];
}

type Transition = TripodSignalChange & { from: TripodState };
const isTransition = (c: TripodSignalChange): c is Transition => c.from !== null;

/** 상태 전환 이력 (최신순) — 첫 판정 시작 항목은 매매가 아니므로 제외 */
const TripodSignalHistory = ({ changes, stats }: Props) => {
  const [grade] = useTripodGrade();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const transitions = changes.filter(isTransition).reverse();

  return (
    <section className="rounded-2xl bg-card border border-edge p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink-1">신호 이력</h3>
        <p className="text-[11px] text-ink-4">
          {stats.since} 이후 {stats.changeCount}회 · 연평균 {stats.perYear.toFixed(1)}회 · 보유 표시는 {grade} 등급
        </p>
      </div>

      <ul className="divide-y divide-(--c-edge) rounded-xl border border-edge">
        {transitions.slice(0, visible).map((c) => (
          <SignalHistoryItem key={c.date} change={c} grade={grade} />
        ))}
      </ul>

      {visible < transitions.length && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + PAGE_SIZE * 2)}
          className="w-full text-xs text-ink-3 hover:text-ink-1 py-2 rounded-lg border border-edge hover:border-edge-hi transition-colors cursor-pointer"
        >
          더 보기 ({transitions.length - visible}건 남음)
        </button>
      )}
    </section>
  );
};

export default TripodSignalHistory;
