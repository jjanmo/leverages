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
