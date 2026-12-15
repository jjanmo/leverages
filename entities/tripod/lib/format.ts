/** 지수 포맷 — 26,064.58 */
export const formatIndex = (v: number, digits = 2): string =>
  v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 부호 포함 퍼센트 — +8.97% / −5.62% */
export const formatSignedPct = (ratio: number, digits = 2): string => {
  const v = ratio * 100;
  const sign = v > 0 ? '+' : v < 0 ? '−' : '';
  return `${sign}${Math.abs(v).toFixed(digits)}%`;
};
