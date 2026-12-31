# DR 대시보드 API (초안)

`aws-3-dr-web`이 `aws-3-dr-was`를 호출하는 규격입니다. 브라우저는 `/drapi/*`만 호출하고, nginx가 WAS(`dr-was:8000`)로 전달합니다.

- 시각은 시간대를 포함한 ISO 8601입니다. 예: `2026-12-30T19:49:40+09:00`
- 오류는 `application/problem+json`이며, `detail`에 화면에 보여 줄 한국어 문구를 넣습니다.
- 로그인은 없습니다. `LIVE`를 켜기 전에 Gateway에서 팀 IP만 허용해야 합니다.
- 다른 사이트에서 보낸 실행 요청을 막기 위해 CSRF 토큰을 씁니다. 변경 요청에는 `GET /drapi/auth/csrf`가 준 `{ headerName, token }`을 헤더로 붙입니다.

| 메서드 | 경로 | 설명 | 응답 |
| --- | --- | --- | --- |
| GET | `/drapi/dr/status` | 화면에 필요한 상태 전체 | `200` 상태 |
| POST | `/drapi/dr/incident` | 장애 선언. 감지되지 않았어도 선언할 수 있음 | `200` 상태 |
| POST | `/drapi/dr/steps/{step}/run` | 단계 실행. 실패한 단계는 실패한 작업부터 이어서 재시도 (`step`은 1~5) | `202` 상태 |
| POST | `/drapi/dr/reset` | 시연 초기화. `SIMULATION`에서만 허용 | `200` 상태 |
| GET | `/drapi/auth/csrf` | CSRF 토큰 | `200` |

`run`은 작업이 끝나기를 기다리지 않고 바로 응답합니다. 화면은 `status`를 작업 중에는 2초, 그 외에는 5초마다 조회합니다.

`run`이 `409`인 경우: 다른 작업이 실행 중일 때, `step`이 `completedSteps + 1`이 아닐 때, 장애가 없을 때(`incidentStartedAt`이 `null`). `LIVE`에서 `reset`을 호출하거나, 진행 중인 장애가 있는데 `incident`를 호출해도 `409`입니다.

| 상태 코드 | 경우 |
| --- | --- |
| `403` | CSRF 오류 |
| `404` | `step`이 1~5가 아님 |
| `409` | 지금 실행할 수 없음 (위 설명) |

`detail`이 없으면 화면이 상태 코드별 기본 문구를 보여 줍니다.

## 상태

```json
{
  "mode": "SIMULATION",
  "completedSteps": 1,
  "running": { "step": 2, "job": "MySQL 백업 복원", "message": "승인 대기 중" },
  "failed": null,
  "target": "NOTICE",
  "infra": {
    "cloud": "AWS",
    "items": [
      { "name": "DNS", "status": "UP" },
      { "name": "EKS", "status": "DOWN" },
      { "name": "MySQL", "status": "DOWN" },
      { "name": "Object Storage", "status": "DOWN" }
    ]
  },
  "detectedAt": "2026-12-30T19:49:40+09:00",
  "incidentStartedAt": "2026-12-30T19:49:40+09:00",
  "recoveredAt": null,
  "lastBackupAt": "2026-12-30T19:45:00+09:00",
  "logs": [{ "at": "2026-12-30T19:49:40+09:00", "message": "AWS 서울 리전 장애 감지" }],
  "noticeUrl": null,
  "serverTime": "2026-12-30T19:50:06+09:00"
}
```

| 필드 | 설명 |
| --- | --- |
| `mode` | `SIMULATION`(인프라를 바꾸지 않음), `LIVE`(실제 전환). 서버 설정으로만 정함 |
| `completedSteps` | 완료한 단계 수, 0~5 |
| `running` | 실행 중인 단계와 작업 이름. 없으면 `null`. `message`는 "승인 대기 중" 같은 추가 안내이며 없으면 `null` |
| `failed` | `{ "step": 2, "job": "MySQL 백업 복원", "message": "..." }`. 재시도를 시작하면 `null` |
| `target` | DNS 연결 대상: `AWS`, `NOTICE`, `AZURE`, `UNKNOWN`(DNS 조회 실패) |
| `infra.cloud` | 상태를 보여 줄 클라우드: `AWS`, `AZURE` |
| `infra.items[].status` | `UP`, `DOWN`, `UNKNOWN` |
| `detectedAt` | 자동 감지 시각. 감지된 장애가 없으면 `null` |
| `incidentStartedAt` | 장애 시작 시각. 선언 전에는 `null` |
| `recoveredAt` | 3단계 완료 시각. RTO 계산에 씀 |
| `lastBackupAt` | 장애 시점에 복원할 수 있는 가장 최근 백업 시각. RPO 계산에 씀. 장애 선언 후에는 그 시점 값으로 고정. `null`이면 화면에 "확인 불가" |
| `logs` | 최신순, 최대 100건 |
| `noticeUrl` | 안내 페이지(`aws-3-dr-user-web`) 주소. 없으면 `null`. 지금은 화면에서 쓰지 않음 |
| `serverTime` | 응답 시각. 브라우저 시계 오차를 보정하는 데 씀 |

## 장애 선언

- 자동 감지는 `detectedAt`만 채웁니다. 전환은 관리자가 장애를 선언해야 시작할 수 있습니다.
- 선언 전에 `detectedAt`이 있으면 화면은 "장애 의심"을 보여 줍니다. 선언 전에 AWS가 정상으로 돌아오면 다시 `null`로 바꿉니다. 이 동작은 `LIVE`를 만들 때 구현합니다.
- `incidentStartedAt`은 `detectedAt`이 있으면 그 시각, 없으면 선언 시각입니다.
- 5단계가 끝나면 `detectedAt`은 `null`로 바꾸고, `incidentStartedAt`은 복구 지표를 보여 주기 위해 남겨 둡니다.
- 5단계가 끝난 뒤 다시 선언하면 `completedSteps`는 0, `recoveredAt`은 `null`로 돌아갑니다.
- `SIMULATION`은 장애 의심 상태에서 시작하고, `reset`도 이 상태로 되돌립니다.

## 단계와 작업

| 단계 | 작업 (`running.job`) |
| --- | --- |
| 1 장애 안내 페이지 활성화 | DNS 전환 |
| 2 Failover 실행 | AKS 노드 확장, MySQL 백업 복원, WEB · WAS 배포, 예약 및 로그인 검증 |
| 3 Azure 서비스 전환 | Azure 연결 확인 |
| 4 Failback 준비 및 검증 | AWS 서울 리전 정상화 확인, 복원 기준점 대조, binlog 역이관 및 사전 검증 |
| 5 AWS 서비스 전환 | Azure 쓰기 차단, 최종 binlog 반영, 정합성 검증, AWS 전환 및 쓰기 재개, Azure 임시 리소스 정리 |

4, 5단계의 작업 이름은 확정이 아닙니다. 작업 이름은 화면에 그대로 나오므로 WAS에서 바꿔도 화면 수정은 필요 없습니다.

## 아직 정하지 않은 것

- Failback 방식: 시안은 binlog 역이관, 통합 DR 다이어그램은 전체 덤프입니다. 4, 5단계의 작업 이름이 달라집니다.
