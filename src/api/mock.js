// WAS 없이 화면을 확인하기 위한 가짜 응답 (npm run dev:mock)
// 장애 의심 상태에서 시작한다. ?normal 은 장애가 없는 평상시, ?fail=2 는 2단계의 첫 실행이 실패하는 상황을 보여 준다
import { STEPS } from '@/features/dr/steps'

const JOBS = [
  ['DNS 전환'],
  ['AKS 노드 확장', 'MySQL 백업 복원', 'WEB · WAS 배포', '예약 및 로그인 검증'],
  ['Azure 연결 확인'],
  ['AWS 서울 리전 정상화 확인', '복원 기준점 대조', 'binlog 역이관 및 사전 검증'],
  ['Azure 쓰기 차단', '최종 binlog 반영', '정합성 검증', 'AWS 전환 및 쓰기 재개', 'Azure 임시 리소스 정리'],
]
const JOB_MS = 1100
const BACKUP_MS = 15 * 60_000
const params = new URLSearchParams(location.search)
const iso = (ms) => new Date(ms).toISOString()

let state
let failStep
let timer

function log(message) {
  state.logs.unshift({ at: iso(Date.now()), message })
}

function reset() {
  clearTimeout(timer)
  const now = Date.now()
  const detected = !params.has('normal')
  failStep = Number(params.get('fail'))
  state = {
    completedSteps: 0,
    running: null,
    failed: null,
    detectedAt: detected ? iso(now) : null,
    incidentStartedAt: null,
    recoveredAt: null,
    lastBackupAt: iso(now - (now % BACKUP_MS)),
    logs: [],
  }
  if (detected) log('AWS 서울 리전 장애 감지')
}

function run(step, index) {
  const job = JOBS[step - 1][index]
  if (!job) {
    state.running = null
    state.completedSteps = step
    if (step === 3) state.recoveredAt = iso(Date.now())
    if (step === STEPS.length) state.detectedAt = null
    log(`${STEPS[step - 1].title} 완료`)
    return
  }
  if (failStep === step && index === JOBS[step - 1].length - 1) {
    failStep = 0
    state.running = null
    state.failed = { step, job, message: '응답 시간이 초과되었습니다.' }
    log(`${job} 실패`)
    return
  }
  state.running = { step, job, message: null }
  log(`${job} 진행 중`)
  timer = setTimeout(() => run(step, index + 1), JOB_MS)
}

function snapshot() {
  const { completedSteps: done, incidentStartedAt, detectedAt } = state
  const onAzure = done === 3 || done === 4
  const up = done >= 3 || (!incidentStartedAt && !detectedAt)
  return structuredClone({
    ...state,
    mode: 'SIMULATION',
    target: ['AWS', 'NOTICE', 'NOTICE', 'AZURE', 'AZURE', 'AWS'][done],
    infra: {
      cloud: onAzure ? 'AZURE' : 'AWS',
      items: ['DNS', onAzure ? 'AKS' : 'EKS', 'MySQL', 'Object Storage'].map((name) => ({
        name,
        status: up || name === 'DNS' ? 'UP' : 'DOWN',
      })),
    },
    noticeUrl: null,
    serverTime: iso(Date.now()),
  })
}

reset()

export const mock = {
  getStatus: async () => snapshot(),
  declareIncident: async () => {
    if (state.incidentStartedAt && state.completedSteps < STEPS.length) throw new Error('이미 진행 중인 장애가 있습니다.')
    const startedAt = state.detectedAt ? Date.parse(state.detectedAt) : Date.now()
    Object.assign(state, {
      completedSteps: 0,
      recoveredAt: null,
      incidentStartedAt: iso(startedAt),
      lastBackupAt: iso(startedAt - (startedAt % BACKUP_MS)),
    })
    log('장애 선언')
    return snapshot()
  },
  runStep: async (step) => {
    if (state.running || !state.incidentStartedAt || step !== state.completedSteps + 1) {
      throw new Error('지금은 실행할 수 없는 단계입니다.')
    }
    // 실패한 작업부터 이어서 한다
    const from = state.failed ? JOBS[step - 1].indexOf(state.failed.job) : 0
    state.failed = null
    run(step, from)
    return snapshot()
  },
  reset: async () => {
    reset()
    return snapshot()
  },
}
