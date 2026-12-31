import { Banner } from '@/shared'
import { formatTime } from '@/shared/utils/datetime'
import { HEADLINES } from './labels'
import { STEPS, describe, incidentOf } from './steps'

function bannerOf(status, error, actionError) {
  const { completedSteps: done, running, failed, incidentStartedAt, mode } = status
  if (error) return { title: '상태를 갱신하지 못했습니다', detail: error }
  if (failed) return { title: `${failed.job} 실패`, detail: failed.message }
  if (actionError) return { title: '요청을 실행하지 못했습니다', detail: actionError }
  if (incidentOf(status).suspected) {
    return {
      title: 'AWS 서울 리전 장애 의심',
      detail: `${formatTime(status.detectedAt)} 감지 · 실제 장애인지 확인한 뒤 선언해 주세요.`,
    }
  }
  if (!incidentStartedAt) return { title: 'AWS 서비스 정상 운영 중', detail: '감지된 장애가 없습니다.', ok: true }

  let detail = done < STEPS.length ? describe(done, mode) : ''
  if (running) detail = [`${running.job} 진행 중`, running.message].filter(Boolean).join(' · ')
  else if (done === STEPS.length) detail = mode === 'SIMULATION' ? '시연 종료' : '전환 종료'
  return { title: HEADLINES[done], detail, ok: done >= 3 }
}

export function StatusBanner({ status, error, actionError }) {
  return <Banner {...bannerOf(status, error, actionError)} />
}
