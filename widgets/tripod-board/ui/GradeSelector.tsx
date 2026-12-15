'use client';

import { TRIPOD_GRADES, type TripodGrade } from '@/entities/tripod';
import { cn } from '@/shared/lib/cn';

const GRADE_HINT: Record<TripodGrade, string> = {
  Max: '최대 3배 · 감속 1.5배',
  Core: '최대 2.5배 · 감속 1.5배',
  Base: '최대 2배 · 감속 1배',
};

interface Props {
  grade: TripodGrade;
  onChange: (grade: TripodGrade) => void;
}

const GradeSelector = ({ grade, onChange }: Props) => (
  <div className="space-y-1.5">
    <div role="radiogroup" aria-label="등급" className="inline-flex rounded-lg bg-tab-bar p-0.5 border border-edge">
      {TRIPOD_GRADES.map((g) => (
        <button
          key={g}
          type="button"
          role="radio"
          aria-checked={g === grade}
          onClick={() => onChange(g)}
          className={cn(
            'px-3 py-1 text-xs rounded-md transition-colors cursor-pointer',
            g === grade ? 'bg-tab-active text-ink-1 font-semibold shadow-sm' : 'text-ink-3 hover:text-ink-1'
          )}
        >
          {g}
        </button>
      ))}
    </div>
    <p className="text-[11px] text-ink-4 sm:text-right">{GRADE_HINT[grade]}</p>
  </div>
);

export default GradeSelector;
