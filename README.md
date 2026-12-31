# VitaPet DR 대시보드

AWS 서울 리전 장애 때 관리자가 Azure로 전환하고 다시 AWS로 복귀시키는 운영 화면입니다. React로 만들고 nginx가 제공하며, `/drapi/*`는 `aws-3-dr-was`로 전달합니다. API 규격은 [API.md](API.md)에 있습니다.

## 로컬 실행

```bash
npm install
npm run dev:mock
```

화면: `http://localhost:5173/admin/`

`dev:mock`은 WAS 없이 가짜 데이터로 동작합니다. 가짜 데이터는 운영 빌드에 포함되지 않습니다.

| 주소 | 상황 |
| --- | --- |
| `/admin/` | 장애 의심 상태에서 시작. 장애를 선언해야 1단계를 실행할 수 있음 |
| `/admin/?normal` | 장애가 없는 평상시 |
| `/admin/?fail=2` | 2단계가 한 번 실패한 뒤 재시도 |

WAS와 연결하려면 `VITE_API_TARGET=http://<WAS 주소>:8000 npm run dev`로 실행합니다. 기본값은 `http://localhost:8000`입니다.

## 컨테이너

| 항목 | 값 |
| --- | --- |
| 이미지 | `kdt6aws3finalprodacr.azurecr.io/aws-3-dr-web:<커밋 SHA 7자리>` |
| 주소 | 화면 `/admin`, API `/drapi` (그 외 주소는 404) |
| 포트 | 8080 (헬스 체크 `/healthz`) |
| 환경 변수 | `WAS_HOST`(기본값 `dr-was`), `WAS_PORT`(기본값 `8000`) |

nginx는 기동할 때 `WAS_HOST`를 조회하므로 WAS Service가 먼저 있어야 합니다.

## 접근 제한

로그인이 없어서 주소에 접속할 수 있는 사람은 누구나 실행할 수 있습니다. `LIVE`를 켜기 전에 Gateway에서 팀 IP만 허용해야 합니다.

## CI/CD

- `dev`, `main` 대상 PR: lint, 이미지 빌드, Trivy 검사
- `main` push: 같은 검사를 거쳐 GHCR에 올리고 ACR로 복사합니다. `DEPLOY_ENABLED`가 `true`이면 `aws-3-deploy`의 이미지 태그도 갱신합니다.

필요한 변수와 시크릿은 [ci.yaml](.github/workflows/ci.yaml) 위쪽에 적혀 있습니다.
