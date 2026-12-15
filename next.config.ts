import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    staleTimes: {
      dynamic: 3600,  // 뮤테이션(관심종목·매매일지) 시 router.refresh()로 수동 무효화
      static: 3600,
    },
  },
  // 무한매수법 탭은 트라이팟으로 피벗됨 — 기존 북마크 보존
  redirects: async () => [{ source: '/infinite', destination: '/tripod', permanent: true }],
};

export default nextConfig;
