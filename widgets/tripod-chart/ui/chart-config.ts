import type { SeriesMarkerBarPosition, SeriesMarkerShape } from 'lightweight-charts';
import type { TripodState } from '@/entities/tripod';

export const CHART_THEME = {
  dark: { text: '#8e96a8', grid: '#222a3b', border: '#2a3244', bandAlpha: 0.14 },
  light: { text: '#64748b', grid: '#f1f5f9', border: '#e2e8f0', bandAlpha: 0.12 },
} as const;

/** 원본 인디케이터와 같은 선 색 — 파랑: 250일선, 노랑: 감속선, 빨강: 하락선 */
export const LINE_COLOR = {
  ma: '#3b82f6',
  slow: '#eab308',
  lower: '#ef4444',
} as const;

export const CANDLE_COLOR = { up: '#26a69a', down: '#ef5350' } as const;

export const RANGE_OPTIONS = [
  { key: '6M', label: '6개월', bars: 126 },
  { key: '1Y', label: '1년', bars: 252 },
  { key: '3Y', label: '3년', bars: 756 },
  { key: '5Y', label: '5년', bars: Infinity },
] as const;
export type RangeKey = (typeof RANGE_OPTIONS)[number]['key'];

/**
 * 상태 전환 마커 — 원본: 초록 ▲ 최대 배수 / 노랑 ◆ 1.5배 / 빨강 ▼ 현금
 * (lightweight-charts에는 마름모가 없어 감속 전환은 원형으로 표시)
 */
export const MARKER_SHAPE: Record<TripodState, SeriesMarkerShape> = {
  TRIPOD: 'arrowUp',
  BIPOD: 'circle',
  MONOPOD: 'circle',
  NOPOD: 'arrowDown',
};

/** 마커 라벨 — 배경·캔들 색과 겹쳐도 식별되도록 */
export const MARKER_TEXT: Record<TripodState, string> = {
  TRIPOD: 'TRI',
  BIPOD: 'BI',
  MONOPOD: 'MONO',
  NOPOD: 'NO',
};

/** 레버리지를 올리는 전환은 봉 아래, 내리는 전환은 봉 위 */
const LEVEL: Record<TripodState, number> = { TRIPOD: 3, BIPOD: 2, MONOPOD: 1, NOPOD: 0 };
export const markerPosition = (from: TripodState, to: TripodState): SeriesMarkerBarPosition =>
  LEVEL[to] > LEVEL[from] ? 'belowBar' : 'aboveBar';

export const withAlpha = (hex: string, alpha: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};
