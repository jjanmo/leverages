const SigmaIcon = () => <span className="text-[20px] font-semibold leading-none select-none">σ</span>;

// 삼각대: 상판 + 다리 세 개 (방향 · 공포 · 피로도)
const TripodIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 3h6" />
    <path d="M12 3 5 21" />
    <path d="M12 3v18" />
    <path d="m12 3 7 18" />
  </svg>
);

const PortfolioIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" />
  </svg>
);

export const NAV_ITEMS = [
  { label: '시그마 전략', href: '/sigma', Icon: SigmaIcon },
  { label: '트라이팟', href: '/tripod', Icon: TripodIcon },
  { label: '포트폴리오', href: '/portfolio', Icon: PortfolioIcon },
];
