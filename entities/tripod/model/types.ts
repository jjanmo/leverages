import type { TripodState } from './constants';

/** NDX 일봉 + 같은 날짜로 정렬한 VIX 종가 */
export interface TripodBar {
  date: string; // "2026-12-15" (뉴욕 현지 날짜)
  open: number;
  high: number;
  low: number;
  close: number;
  vix: number; // VIX 종가 — 결측일은 직전 값으로 채움
}

export interface TripodSeries {
  bars: TripodBar[];
  /** 정규장 진행 중이면 마지막 봉은 미완성 → 판정은 잠정 */
  isMarketOpen: boolean;
}

export type TripodRegime = 'UP' | 'DOWN';

/** 판정이 가능한 날(워밍업 이후)의 지표 + 상태 */
export interface TripodPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  vix: number;
  vix10: number; // VIX 10일 평균
  ma: number; // 250일선
  upperLine: number; // 250일선 × 1.01 (상승 전환선)
  lowerLine: number; // 250일선 × 0.95 (하락 전환선, 차트 빨간 선)
  high52: number; // 52주(252거래일) 종가 최고값
  slowLine: number; // 52주 최고가 × 0.91 (감속선, 차트 노란 선)
  drawdown: number; // 52주 고점 대비 낙폭 (음수, -0.12 = -12%)
  regime: TripodRegime;
  state: TripodState;
}

export interface TripodSignalChange {
  date: string; // 신호 발생일 (종가 확정)
  from: TripodState | null;
  to: TripodState;
  close: number;
  /** 체결일 = 다음 거래일 종가. 아직 다음 거래일이 없으면 null */
  executionDate: string | null;
}

/** 세 다리(방향·공포·피로도) 각각의 통과 여부 */
export interface TripodLeg {
  key: 'trend' | 'fear' | 'fatigue';
  label: string;
  value: string;
  threshold: string;
  pass: boolean | null; // null = 현재 국면에서 판정에 쓰지 않음
}

/** 다른 상태로 넘어가는 조건 — 가격 조건과 VIX 조건 중 하나 이상 */
export interface TripodTarget {
  state: TripodState;
  price: number | null; // 지수가 도달해야 하는 가격
  pct: number | null; // 현재가 대비 변화율
  vixCondition: string | null; // 예: "VIX10 < 18"
}

export interface TripodSnapshot {
  point: TripodPoint;
  legs: TripodLeg[];
  targets: TripodTarget[];
  stateSince: string; // 현재 상태가 시작된 신호일
  isProvisional: boolean; // 장중 → 마지막 봉 미완성
}

export interface TripodResult {
  points: TripodPoint[];
  changes: TripodSignalChange[];
  snapshot: TripodSnapshot;
  stats: {
    since: string; // 판정 시작일
    changeCount: number;
    perYear: number; // 연평균 신호 변경(=매매) 횟수
  };
}

/** 차트 전송용 경량 포인트 (RSC 페이로드 축소) */
export interface TripodChartPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ma: number;
  lowerLine: number;
  slowLine: number;
  vix10: number;
  drawdown: number;
  state: TripodState;
}
