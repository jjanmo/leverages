# TRIPOD 신호 페이지 구현 계획

무한매수법(`/infinite`) 탭을 삭제하고 TRIPOD 매매법 신호 페이지(`/tripod`)로 피벗한다.
원본: 송팀장 「TRIPOD 매매법 실전 가이드」 PDF + 유튜브 영상. 개인 재현 구현이며 공식 인디케이터가 아니다.

> **작업 재개 시**: 아래 [진행 체크리스트](#진행-체크리스트)에서 체크되지 않은 첫 항목부터 이어간다.
> 브랜치: `feat/tripod` · 커밋은 기능 단위로 나눈다.

---

## 규칙 (고정 상수 — 튜닝 UI 없음)

| 값 | 의미 |
|---|---|
| 250 | NDX 종가 250일 단순이동평균 |
| 1.01 | 종가 > MA250 × 1.01 → 상승 국면 전환 |
| 0.95 | 종가 < MA250 × 0.95 → 하락 국면 전환 (사이 구간은 전날 국면 유지) |
| 10 | VIX 종가 10거래일 평균 (VIX10) |
| 28 | 상승 국면: VIX10 < 28 그리고 52주 낙폭 9% 이내 → TRIPOD, 아니면 BIPOD |
| 18 | 하락 국면: VIX10 < 18 → MONOPOD, 아니면 NOPOD |
| 9 | 52주 낙폭 = 종가 / (최근 252거래일 종가 최고값) − 1 |

등급별 보유 비중

| 상태 | Max | Core | Base |
|---|---|---|---|
| TRIPOD | TQQQ 100% | QLD 50% + TQQQ 50% | QLD 100% |
| BIPOD / MONOPOD | QQQ 50% + QLD 50% | QQQ 50% + QLD 50% | QQQ 100% |
| NOPOD | 현금 100% | 현금 100% | 현금 100% |

신호는 종가에 확정되고, 교체는 다음 거래일 종가에 한다.

## 데이터 검증 결과 (2026-12-16)

- Yahoo `^NDX`, `^VIX` 일봉을 1990-01-02부터 받을 수 있다.
- `range=max`는 Yahoo가 월봉·분기봉으로 다운샘플링하므로 쓰지 않는다. `period1/period2`를 쓴다.
- VIX는 결측일이 있으므로 NDX 날짜를 기준으로 맞추고 직전 값으로 채운다(forward-fill).
- 원본 인디케이터 스크린샷과 비교: 250일선, ×0.95선, 52주 낙폭 일치. 노란선 0.001% 오차. 연평균 매매 8.12회(원본 8.1회).

## 아키텍처

```
entities/tripod/
  api/fetchTripodSeries.ts   ^NDX + ^VIX 패칭, 날짜 정렬, VIX forward-fill
  model/constants.ts         TRIPOD_PARAMS, 상태·등급·보유 비중 정의
  model/calc.ts              지표 계산, 상태 머신, 다음 단계까지 거리, 신호 이력
  model/types.ts
widgets/tripod-board/        현황판 + 등급 선택 (클라이언트, localStorage)
widgets/tripod-chart/        lightweight-charts 캔들 + 선 3개 + 배경색 + 마커
widgets/tripod-history/      신호 변경 이력 (신호일 / 체결일)
app/tripod/page.tsx          Suspense 스트리밍, 서버 계산 → props 전달
```

- 계산은 서버에서 1990년부터 전체를 돌린다(국면 상태 머신 워밍업).
- 클라이언트로는 최근 5년 차트 데이터와 전체 신호 변경 로그만 보낸다.
- 캐시: 장중 300초, 장외 3600초.
- 장중에는 마지막 봉이 미완성이므로 "장중 잠정 판정"으로 표시한다.

## 진행 체크리스트

Phase 1
- [x] 0. 계획 문서 작성 (이 문서)
- [x] 1. `/infinite` 삭제 → `/tripod` 라우트·네비게이션 피벗
- [x] 2. `entities/tripod` 데이터 패칭 (NDX + VIX)
- [x] 3. `entities/tripod` 판정 엔진 (지표, 상태 머신, 거리, 이력)
- [x] 4. 현황판 + 등급 선택 위젯 + 페이지 연결
- [x] 5. lightweight-charts 도입 + 신호 차트 위젯
- [ ] 6. 신호 이력 위젯
- [ ] 7. CLAUDE.md 갱신 + Phase 2/3 상세 계획
- [ ] 8. 최종 리포트 (커밋별 도식화)

Phase 2 (성과 패널), Phase 3 (알림): Phase 1 완료 후 상세화한다.
