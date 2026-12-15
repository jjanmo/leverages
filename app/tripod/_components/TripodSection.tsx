import { buildTripod, fetchTripodSeries } from '@/entities/tripod';
import { TripodStatusBoard } from '@/widgets/tripod-board';

/** 서버에서 1990년부터 판정을 계산한 뒤 결과만 클라이언트 위젯으로 내려보낸다 */
const TripodSection = async () => {
  const tripod = buildTripod(await fetchTripodSeries());

  return (
    <div className="space-y-6">
      <TripodStatusBoard snapshot={tripod.snapshot} />
    </div>
  );
};

export default TripodSection;
