import { buildTripod, fetchTripodSeries, toChartPoints } from '@/entities/tripod';
import { TripodStatusBoard } from '@/widgets/tripod-board';
import { TripodChart } from '@/widgets/tripod-chart';
import { TripodSignalHistory } from '@/widgets/tripod-history';

const CHART_YEARS = 5;

/** 서버에서 1990년부터 판정을 계산한 뒤 결과만 클라이언트 위젯으로 내려보낸다 */
const TripodSection = async () => {
  const tripod = buildTripod(await fetchTripodSeries());

  return (
    <div className="space-y-6">
      <TripodStatusBoard snapshot={tripod.snapshot} />
      <TripodChart points={toChartPoints(tripod.points, CHART_YEARS)} />
      <TripodSignalHistory changes={tripod.changes} stats={tripod.stats} />
    </div>
  );
};

export default TripodSection;
