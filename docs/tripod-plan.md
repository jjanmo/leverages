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
- [x] 6. 신호 이력 위젯
- [x] 7. CLAUDE.md 갱신 + Phase 2/3 상세 계획
- [x] 8. 최종 리포트 (커밋별 도식화)

Phase 2 / Phase 3 체크리스트는 아래 상세 계획에서 결정 사항이 확정된 뒤 추가한다.

---

## Phase 2 — 성과 패널 (PDF PART 9 · 10)

"특정 날짜부터 TRIPOD를 따랐다면 어떻게 됐을까"를 QQQ·QLD·TQQQ 단순 보유와 비교한다. **매매 판단용이 아니라 규칙대로 가고 있는지 확인하는 용도**다.

### 시뮬레이션 규칙 (원본 백테스트 조건에 맞춤)

| 항목 | 값 |
|---|---|
| 체결 | 신호일 다음 거래일 종가. 신호 직후 이틀은 성과 패널 보유가 신호 패널보다 한 발 늦다 (정상) |
| 리밸런싱 | 신호가 바뀔 때만. 그 사이에는 비중이 벌어지도록 둔다 |
| 거래비용 | 편도 0.05% (교체 금액 기준) |
| 레버리지 ETF | NDX 일간 수익률 × L − (운용보수 + (L−1) × 조달금리) / 252 로 합성 |
| 운용보수 | QQQ 0.20% · QLD 0.95% · TQQQ 0.84% (연) |
| 조달금리 · 현금 이자 | `^IRX` (13주 국채, 1990년부터 받을 수 있음 ✅) |
| 배당 | ⚠️ `^XNDX`(총수익 지수)는 Yahoo에서 히스토리가 없음 → 아래 결정 사항 |
| 세금 · 환율 | 반영하지 않음 (원본과 동일) |

### 산출 지표
평가액·수익률 · CAGR(1년 미만이면 "기간이 짧아 과장됨" 경고) · 현재 낙폭 · MDD · 매매 횟수 · 경과일 · 벤치마크 3종 수익률 · 수익률(%) 곡선 차트(lightweight-charts LineSeries 4개 + 원금 점선)

### 구조
```
entities/tripod/model/simulate.ts   순수 함수: (일간 수익률, 금리, 상태, 시작일, 등급) → 일별 평가액 곡선
app/api/tripod/series/route.ts      시뮬레이션용 압축 배열 (date, ndxRet, irx, state) — 페이지 초기 페이로드에 넣지 않고 지연 로드
widgets/tripod-performance/         시작일·초기금액 입력(localStorage) + 요약 카드 + 곡선 차트
```
시작일을 바꿀 때마다 서버 왕복이 생기지 않도록 계산은 클라이언트에서 한다(9천 행 × 단순 곱셈이라 수 ms).

### 검증 기준 (구현 후 반드시 대조)
1991-01 ~ 2026-08, 1억 기준 — Max CAGR 32.91% / MDD −62.04% · Core 30.42% / −55.67% · Base 25.18% / −46.64% · QQQ 15.4% / −82.8% · QLD 19.7% / −98.9% · TQQQ 16.4% / −100%.
±1%p 안에 들어오면 합성 방식이 원본과 같다고 본다.

### 결정 필요
1. **배당 처리**: (a) NDX 가격지수 + 고정 배당수익률 연 0.8% 가산 (단순, 오차 있음) · (b) QQQ adjclose로 1999년 이후 총수익 재구성, 이전 구간은 (a) (정확, 복잡) · (c) 배당 무시 (원본과 CAGR 약 0.7~1%p 차이)
2. **롤링 분석**(307개 시작점 최악·중앙·최고, 보유 기간별 손실 확률)까지 넣을지 — 계산은 같은 엔진으로 가능, UI가 하나 더 늘어남

---

## Phase 3 — 신호 변경 알림

매일 미국장 마감 후 판정을 돌려 **상태가 바뀐 날에만** 알린다 (연평균 약 8회).

### 흐름
```
스케줄러 (평일 22:30 UTC — EST/EDT 모두 마감 후, Yahoo 종가 반영 대기)
  → GET /api/cron/tripod  (Authorization: Bearer CRON_SECRET)
      → fetchTripodSeries → buildTripod  (Phase 1 엔진 재사용, 장중 잠정 판정은 건너뜀)
      → Supabase tripod_signals 의 마지막 행과 비교
      → 다르면: 행 upsert + 알림 발송 / 같으면: 종료 (멱등)
```

### 저장소
`tripod_signals(date pk, state, from_state, close, vix10, drawdown, notified_at)` — 같은 날 여러 번 실행돼도 한 번만 알린다. 접근 알림(BIPOD·NOPOD 선 3% 이내)을 넣는다면 `tripod_alerts(kind, armed_at)`로 선을 다시 벗어날 때까지 중복 발송을 막는다.

### 메시지 예시
```
[TRIPOD] 2026-11-20 BIPOD → NOPOD
보유(Max): QQQ 50% + QLD 50% → 현금 100%
체결: 다음 거래일(11/23) 종가 · NDX 25,029 · VIX10 24.1 · 52주 낙폭 −19.8%
```

### 결정 필요
1. **스케줄러**: (a) 배포처가 Vercel이면 Vercel Cron (설정 1줄) · (b) GitHub Actions에서 curl (기존 kr-stocks 워크플로 패턴)
2. **알림 채널**: (a) 텔레그램 봇 — 개인용으로 가장 간단, 토큰 2개면 끝 (추천) · (b) 이메일(Resend 등) · (c) 웹 푸시 — iOS는 홈 화면 설치가 필요하고 구현량이 큼
3. **접근 알림**까지 넣을지 (원본 인디케이터의 "BIPOD 접근 / NOPOD 접근")
