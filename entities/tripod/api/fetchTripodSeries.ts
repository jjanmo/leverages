import { AppError } from '@/shared/lib/app-error';
import { isNyseMarketHours } from '@/shared/lib/ticker';
import type { TripodBar, TripodSeries } from '../model/types';

const NDX_SYMBOL = '^NDX';
const VIX_SYMBOL = '^VIX';

// 1990-01-01 UTC — 250일선·52주 고점 워밍업 후 1991년부터 판정 가능
// ⚠️ range=max 는 Yahoo가 월봉·분기봉으로 다운샘플링하므로 period1/period2 를 쓴다
const PERIOD_START = 631152000;
const TIMEOUT_MS = 10_000;

const YAHOO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  Referer: 'https://finance.yahoo.com',
  Origin: 'https://finance.yahoo.com',
};

interface DailyRow {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number;
}

const fetchYahooDaily = async (symbol: string, revalidate: number): Promise<DailyRow[]> => {
  const period2 = Math.floor(Date.now() / 1000);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&period1=${PERIOD_START}&period2=${period2}`;

  const res = await fetch(url, {
    headers: YAHOO_HEADERS,
    next: { revalidate },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => {
    throw new AppError('FETCH_FAILED');
  });
  if (!res.ok) throw new AppError(res.status === 404 ? 'SYMBOL_NOT_FOUND' : 'FETCH_FAILED');

  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result?.timestamp) throw new AppError('FETCH_FAILED');

  // 타임스탬프에 거래소 UTC 오프셋을 더해 현지 날짜로 변환 (NDX·VIX 날짜 키를 일치시키기 위함)
  const gmtOffset: number = result.meta?.gmtoffset ?? 0;
  const timestamps: number[] = result.timestamp;
  const quote = result.indicators.quote[0];

  const byDate = new Map<string, DailyRow>();
  timestamps.forEach((t, i) => {
    const close = quote.close[i];
    if (close == null || close === 0) return;
    const date = new Date((t + gmtOffset) * 1000).toISOString().slice(0, 10);
    // 같은 날짜 중복 시 마지막(최신) 항목 유지
    byDate.set(date, { date, open: quote.open[i], high: quote.high[i], low: quote.low[i], close });
  });

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
};

/**
 * TRIPOD 판정에 필요한 NDX 일봉 + VIX 종가 시계열.
 * NDX 거래일을 기준으로 VIX를 정렬하고, VIX 결측일은 직전 값으로 채운다.
 */
export const fetchTripodSeries = async (): Promise<TripodSeries> => {
  const isMarketOpen = isNyseMarketHours();
  const revalidate = isMarketOpen ? 300 : 3600;

  const [ndx, vix] = await Promise.all([
    fetchYahooDaily(NDX_SYMBOL, revalidate),
    fetchYahooDaily(VIX_SYMBOL, revalidate),
  ]);

  const vixByDate = new Map(vix.map((r) => [r.date, r.close]));
  const bars: TripodBar[] = [];
  let lastVix: number | null = null;

  for (const row of ndx) {
    lastVix = vixByDate.get(row.date) ?? lastVix;
    if (lastVix === null) continue; // VIX 시작 전 구간은 버림
    bars.push({
      date: row.date,
      open: row.open ?? row.close,
      high: row.high ?? row.close,
      low: row.low ?? row.close,
      close: row.close,
      vix: lastVix,
    });
  }

  if (bars.length === 0) throw new AppError('FETCH_FAILED');
  return { bars, isMarketOpen };
};
