import { TRIPOD_PARAMS, type TripodState } from './constants';
import type {
  TripodBar,
  TripodChartPoint,
  TripodLeg,
  TripodPoint,
  TripodRegime,
  TripodResult,
  TripodSeries,
  TripodSignalChange,
  TripodSnapshot,
  TripodTarget,
} from './types';

const { maWindow, upperBand, lowerBand, vixWindow, vixUpLimit, vixDownLimit, drawdownLimit, highWindow } =
  TRIPOD_PARAMS;

const WARMUP = Math.max(maWindow, highWindow, vixWindow) - 1;
const DAYS_PER_YEAR = 365.25;

/** 국면 판정 — 두 선 사이(−5% ~ +1%)에서는 전날 국면 유지 (히스테리시스) */
const nextRegime = (close: number, ma: number, prev: TripodRegime | null): TripodRegime => {
  if (close > ma * upperBand) return 'UP';
  if (close < ma * lowerBand) return 'DOWN';
  return prev ?? (close >= ma ? 'UP' : 'DOWN');
};

export const judgeState = (regime: TripodRegime, vix10: number, drawdown: number): TripodState => {
  if (regime === 'UP') return vix10 < vixUpLimit && drawdown >= -drawdownLimit ? 'TRIPOD' : 'BIPOD';
  return vix10 < vixDownLimit ? 'MONOPOD' : 'NOPOD';
};

/** 지표 계산 + 국면 상태 머신을 1990년부터 순차 적용 */
export const calcTripodPoints = (bars: TripodBar[]): TripodPoint[] => {
  const points: TripodPoint[] = [];
  let maSum = 0;
  let vixSum = 0;
  let regime: TripodRegime | null = null;

  bars.forEach((bar, i) => {
    maSum += bar.close;
    vixSum += bar.vix;
    if (i >= maWindow) maSum -= bars[i - maWindow].close;
    if (i >= vixWindow) vixSum -= bars[i - vixWindow].vix;
    if (i < WARMUP) return;

    const ma = maSum / maWindow;
    const vix10 = vixSum / vixWindow;
    let high52 = 0;
    for (let j = i - highWindow + 1; j <= i; j++) high52 = Math.max(high52, bars[j].close);
    const drawdown = bar.close / high52 - 1;

    regime = nextRegime(bar.close, ma, regime);

    points.push({
      ...bar,
      vix10,
      ma,
      upperLine: ma * upperBand,
      lowerLine: ma * lowerBand,
      high52,
      slowLine: high52 * (1 - drawdownLimit),
      drawdown,
      regime,
      state: judgeState(regime, vix10, drawdown),
    });
  });

  return points;
};

/** 상태가 바뀐 날만 추출. 체결일은 다음 거래일 */
export const extractSignalChanges = (points: TripodPoint[]): TripodSignalChange[] => {
  const changes: TripodSignalChange[] = [];
  points.forEach((p, i) => {
    const prev = points[i - 1]?.state ?? null;
    if (prev === p.state) return;
    changes.push({
      date: p.date,
      from: prev,
      to: p.state,
      close: p.close,
      executionDate: points[i + 1]?.date ?? null,
    });
  });
  return changes;
};

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

export const buildLegs = (p: TripodPoint): TripodLeg[] => {
  const isUp = p.regime === 'UP';
  const vixLimit = isUp ? vixUpLimit : vixDownLimit;
  return [
    {
      key: 'trend',
      label: '방향 · 250일선 대비',
      value: `${p.close >= p.ma ? '+' : ''}${pct(p.close / p.ma - 1)}`,
      threshold: isUp ? '상승 국면 (하락 전환 −5%)' : '하락 국면 (상승 전환 +1%)',
      pass: isUp,
    },
    {
      key: 'fear',
      label: '공포 · VIX 10일 평균',
      value: p.vix10.toFixed(2),
      threshold: `< ${vixLimit}`,
      pass: p.vix10 < vixLimit,
    },
    {
      key: 'fatigue',
      label: '피로도 · 52주 낙폭',
      value: pct(p.drawdown),
      threshold: isUp ? `≥ −${drawdownLimit * 100}%` : '하락 국면에서는 보지 않음',
      pass: isUp ? p.drawdown >= -drawdownLimit : null,
    },
  ];
};

const priceTarget = (state: TripodState, price: number, close: number, vixCondition: string | null = null) => ({
  state,
  price,
  pct: price / close - 1,
  vixCondition,
});

/** 현재 상태에서 다른 상태로 넘어가기 위한 조건 (원본 현황판의 "○○까지" 줄) */
export const buildTargets = (p: TripodPoint): TripodTarget[] => {
  const vixUpOk = p.vix10 < vixUpLimit;

  switch (p.state) {
    case 'TRIPOD':
      return [
        priceTarget('BIPOD', p.slowLine, p.close, `또는 VIX10 ≥ ${vixUpLimit}`),
        priceTarget('NOPOD', p.lowerLine, p.close, `하락 전환 후 VIX10 ≥ ${vixDownLimit}`),
      ];
    case 'BIPOD': {
      const ddOk = p.drawdown >= -drawdownLimit;
      const tripod: TripodTarget = ddOk
        ? { state: 'TRIPOD', price: null, pct: null, vixCondition: `VIX10 < ${vixUpLimit}` }
        : priceTarget('TRIPOD', p.slowLine, p.close, vixUpOk ? null : `그리고 VIX10 < ${vixUpLimit}`);
      return [tripod, priceTarget('NOPOD', p.lowerLine, p.close, `하락 전환 후 VIX10 ≥ ${vixDownLimit}`)];
    }
    default: {
      // MONOPOD · NOPOD (하락 국면)
      const tripodPrice = Math.max(p.upperLine, p.slowLine);
      const sideways: TripodTarget =
        p.state === 'NOPOD'
          ? { state: 'MONOPOD', price: null, pct: null, vixCondition: `VIX10 < ${vixDownLimit}` }
          : { state: 'NOPOD', price: null, pct: null, vixCondition: `VIX10 ≥ ${vixDownLimit}` };
      return [
        priceTarget('TRIPOD', tripodPrice, p.close, vixUpOk ? null : `그리고 VIX10 < ${vixUpLimit}`),
        priceTarget('BIPOD', p.upperLine, p.close),
        sideways,
      ];
    }
  }
};

export const buildTripod = ({ bars, isMarketOpen }: TripodSeries): TripodResult => {
  const points = calcTripodPoints(bars);
  if (points.length === 0) throw new Error('TRIPOD 판정에 필요한 데이터가 부족합니다');

  const changes = extractSignalChanges(points);
  const latest = points[points.length - 1];

  const snapshot: TripodSnapshot = {
    point: latest,
    legs: buildLegs(latest),
    targets: buildTargets(latest),
    stateSince: changes[changes.length - 1].date,
    isProvisional: isMarketOpen,
  };

  // 첫 항목은 판정 시작(null → 상태)이라 매매 횟수에서 제외
  const tradeCount = changes.length - 1;
  const years =
    (new Date(latest.date).getTime() - new Date(points[0].date).getTime()) / (DAYS_PER_YEAR * 86_400_000);

  return {
    points,
    changes,
    snapshot,
    stats: { since: points[0].date, changeCount: tradeCount, perYear: tradeCount / years },
  };
};

const round2 = (v: number) => Math.round(v * 100) / 100;

/** 최근 N년 구간만 잘라 차트용 경량 포인트로 변환 */
export const toChartPoints = (points: TripodPoint[], years: number): TripodChartPoint[] => {
  const last = points[points.length - 1];
  const cutoff = new Date(last.date);
  cutoff.setFullYear(cutoff.getFullYear() - years);
  const from = cutoff.toISOString().slice(0, 10);

  return points
    .filter((p) => p.date >= from)
    .map((p) => ({
      date: p.date,
      open: round2(p.open),
      high: round2(p.high),
      low: round2(p.low),
      close: round2(p.close),
      ma: round2(p.ma),
      lowerLine: round2(p.lowerLine),
      slowLine: round2(p.slowLine),
      vix10: round2(p.vix10),
      drawdown: Math.round(p.drawdown * 10000) / 10000,
      state: p.state,
    }));
};
