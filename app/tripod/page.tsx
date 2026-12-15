import { Suspense } from 'react';
import DotsPending from '@/shared/ui/DotsPending';
import TripodSection from './_components/TripodSection';

const TripodPage = () => (
  <main className="min-h-[calc(100vh-3rem)] bg-canvas px-4 pt-10 pb-40 sm:px-6">
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg sm:text-2xl font-bold text-ink-1">트라이팟</h2>
        <p className="text-xs text-ink-4">
          나스닥100 일봉 · 250일선(방향) · VIX 10일 평균(공포) · 52주 낙폭(피로도)으로 레버리지 비중을 정합니다.
          송팀장 TRIPOD 매매법을 개인용으로 재현한 것이며 공식 인디케이터가 아닙니다.
        </p>
      </div>
      <Suspense fallback={<DotsPending />}>
        <TripodSection />
      </Suspense>
    </div>
  </main>
);

export default TripodPage;
