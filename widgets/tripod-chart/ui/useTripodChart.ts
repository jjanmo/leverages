'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AreaSeries,
  CandlestickSeries,
  LineSeries,
  LineType,
  TickMarkType,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type SeriesMarker,
  type Time,
} from 'lightweight-charts';
import { STATE_HEX, type TripodChartPoint } from '@/entities/tripod';
import {
  CANDLE_COLOR,
  CHART_THEME,
  LINE_COLOR,
  MARKER_SHAPE,
  MARKER_TEXT,
  RANGE_OPTIONS,
  markerPosition,
  withAlpha,
  type RangeKey,
} from './chart-config';

const QUIET_LINE = { lineWidth: 2, priceLineVisible: false, lastValueVisible: true, crosshairMarkerVisible: false } as const;

const buildMarkers = (points: TripodChartPoint[]): SeriesMarker<Time>[] =>
  points.flatMap((p, i) => {
    const prev = points[i - 1];
    if (!prev || prev.state === p.state) return [];
    return [
      {
        time: p.date as Time,
        position: markerPosition(prev.state, p.state),
        shape: MARKER_SHAPE[p.state],
        color: STATE_HEX[p.state],
        text: MARKER_TEXT[p.state],
        size: 2,
      },
    ];
  });

/** x축 눈금 — 'YYYY-MM-DD' 문자열 시간을 한글 연/월/일로 */
const formatTick = (time: Time, type: TickMarkType): string => {
  const [y, m, d] = String(time).split('-').map(Number);
  if (type === TickMarkType.Year) return `${y}년`;
  if (type === TickMarkType.Month) return `${m}월`;
  return `${d}일`;
};

/**
 * lightweight-charts 인스턴스 수명주기.
 * 테마가 바뀌면 상태 배경색(데이터별 색)까지 다시 칠해야 해서 차트를 재생성한다.
 */
export const useTripodChart = (points: TripodChartPoint[], isDark: boolean, range: RangeKey) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const theme = isDark ? CHART_THEME.dark : CHART_THEME.light;

    const chart = createChart(el, {
      autoSize: true,
      layout: { background: { color: 'transparent' }, textColor: theme.text, fontSize: 11 },
      grid: { vertLines: { color: theme.grid }, horzLines: { color: theme.grid } },
      rightPriceScale: { borderColor: theme.border },
      timeScale: { borderColor: theme.border, rightOffset: 4, tickMarkFormatter: formatTick },
      localization: { locale: 'ko-KR' },
    });

    // 상태 배경색: 별도 스케일에서 값 1인 Area를 패널 전체 높이로 채워 배경처럼 사용
    // (히스토그램은 막대 사이 틈 때문에 줄무늬가 생김 → 점별 색상을 지원하는 Area 사용)
    const bands = chart.addSeries(AreaSeries, {
      priceScaleId: 'bands',
      lineVisible: false,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
      autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 1 } }),
    });
    chart.priceScale('bands').applyOptions({ visible: false, scaleMargins: { top: 0, bottom: 0 } });
    bands.setData(
      points.map((p) => {
        const color = withAlpha(STATE_HEX[p.state], theme.bandAlpha);
        return { time: p.date as Time, value: 1, topColor: color, bottomColor: color };
      })
    );

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: CANDLE_COLOR.up,
      downColor: CANDLE_COLOR.down,
      borderVisible: false,
      wickUpColor: CANDLE_COLOR.up,
      wickDownColor: CANDLE_COLOR.down,
    });
    candles.setData(points.map((p) => ({ time: p.date as Time, open: p.open, high: p.high, low: p.low, close: p.close })));
    createSeriesMarkers(candles, buildMarkers(points));

    const lines = [
      { key: 'ma', color: LINE_COLOR.ma, lineType: LineType.Simple },
      { key: 'slowLine', color: LINE_COLOR.slow, lineType: LineType.WithSteps },
      { key: 'lowerLine', color: LINE_COLOR.lower, lineType: LineType.Simple },
    ] as const;
    lines.forEach(({ key, color, lineType }) => {
      const series = chart.addSeries(LineSeries, { ...QUIET_LINE, color, lineType });
      series.setData(points.map((p) => ({ time: p.date as Time, value: p[key] })));
    });

    // 모든 시리즈가 같은 날짜를 쓰므로 logical index = points index
    chart.subscribeCrosshairMove((param) => {
      const idx = param.logical == null ? null : Math.round(param.logical);
      setHoverIndex(idx !== null && idx >= 0 && idx < points.length ? idx : null);
    });

    chartRef.current = chart;
    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, [points, isDark]);

  // 기간 전환 (차트 재생성 후에도 다시 적용)
  useEffect(() => {
    const bars = RANGE_OPTIONS.find((r) => r.key === range)?.bars ?? Infinity;
    const n = points.length;
    chartRef.current?.timeScale().setVisibleLogicalRange({ from: Math.max(0, n - bars), to: n + 3 });
  }, [range, points, isDark]);

  return { containerRef, hoverIndex };
};
