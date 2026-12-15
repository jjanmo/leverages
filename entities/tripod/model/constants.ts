/**
 * TRIPOD 규칙 값 — 원본(송팀장 TRIPOD 매매법)이 "바꾸면 다른 매매법"이라고 명시하므로 고정한다.
 * 250, 1.01, 0.95, 10, 28, 18, 9
 */
export const TRIPOD_PARAMS = {
  maWindow: 250, // NDX 종가 이동평균 기간
  upperBand: 1.01, // 종가 > MA × 1.01 → 상승 국면
  lowerBand: 0.95, // 종가 < MA × 0.95 → 하락 국면
  vixWindow: 10, // VIX 종가 평균 기간
  vixUpLimit: 28, // 상승 국면 감속 기준
  vixDownLimit: 18, // 하락 국면 보유 기준
  drawdownLimit: 0.09, // 52주 고점 대비 낙폭 한도
  highWindow: 252, // 52주 = 252거래일 (종가 기준 최고값)
} as const;

export const TRIPOD_STATES = ['TRIPOD', 'BIPOD', 'MONOPOD', 'NOPOD'] as const;
export type TripodState = (typeof TRIPOD_STATES)[number];

export const TRIPOD_GRADES = ['Max', 'Core', 'Base'] as const;
export type TripodGrade = (typeof TRIPOD_GRADES)[number];

export type HoldingAsset = 'QQQ' | 'QLD' | 'TQQQ' | 'CASH';
export interface Holding {
  asset: HoldingAsset;
  weight: number; // 0~1
}

const ASSET_MULTIPLE: Record<HoldingAsset, number> = { QQQ: 1, QLD: 2, TQQQ: 3, CASH: 0 };

const DECEL: Holding[] = [
  { asset: 'QQQ', weight: 0.5 },
  { asset: 'QLD', weight: 0.5 },
];
const CASH: Holding[] = [{ asset: 'CASH', weight: 1 }];

/** 등급 × 상태별 보유 비중 (PDF PART 5 기준 표) */
export const GRADE_HOLDINGS: Record<TripodGrade, Record<TripodState, Holding[]>> = {
  Max: {
    TRIPOD: [{ asset: 'TQQQ', weight: 1 }],
    BIPOD: DECEL,
    MONOPOD: DECEL,
    NOPOD: CASH,
  },
  Core: {
    TRIPOD: [
      { asset: 'QLD', weight: 0.5 },
      { asset: 'TQQQ', weight: 0.5 },
    ],
    BIPOD: DECEL,
    MONOPOD: DECEL,
    NOPOD: CASH,
  },
  Base: {
    TRIPOD: [{ asset: 'QLD', weight: 1 }],
    BIPOD: [{ asset: 'QQQ', weight: 1 }],
    MONOPOD: [{ asset: 'QQQ', weight: 1 }],
    NOPOD: CASH,
  },
};

/** 보유 비중의 계좌 배수 (예: QQQ 50% + QLD 50% → 1.5) */
export const calcLeverage = (holdings: Holding[]): number =>
  holdings.reduce((sum, h) => sum + ASSET_MULTIPLE[h.asset] * h.weight, 0);

export const formatHoldings = (holdings: Holding[]): string =>
  holdings.map((h) => `${h.asset === 'CASH' ? '현금' : h.asset} ${Math.round(h.weight * 100)}%`).join(' + ');
