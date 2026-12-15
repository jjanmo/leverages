import type { TripodState } from './constants';

/** 상태별 UI 스타일 (원본 인디케이터 배경색: 초록 · 노랑 · 주황 · 빨강) */
export const STATE_STYLE: Record<TripodState, { badge: string; text: string; dot: string; label: string }> = {
  TRIPOD: {
    badge: 'bg-green-500/15 border-green-500/40 text-green-700 dark:text-green-400',
    text: 'text-green-700 dark:text-green-400',
    dot: 'bg-green-500',
    label: '최대 배수',
  },
  BIPOD: {
    badge: 'bg-yellow-500/15 border-yellow-500/40 text-yellow-700 dark:text-yellow-400',
    text: 'text-yellow-700 dark:text-yellow-400',
    dot: 'bg-yellow-500',
    label: '상승 감속',
  },
  MONOPOD: {
    badge: 'bg-orange-500/15 border-orange-500/40 text-orange-700 dark:text-orange-400',
    text: 'text-orange-700 dark:text-orange-400',
    dot: 'bg-orange-500',
    label: '하락 보유',
  },
  NOPOD: {
    badge: 'bg-red-500/15 border-red-500/40 text-red-700 dark:text-red-400',
    text: 'text-red-700 dark:text-red-400',
    dot: 'bg-red-500',
    label: '현금',
  },
};

/** 차트용 상태 색 (배경 밴드·마커) */
export const STATE_HEX: Record<TripodState, string> = {
  TRIPOD: '#22c55e',
  BIPOD: '#eab308',
  MONOPOD: '#f97316',
  NOPOD: '#ef4444',
};
