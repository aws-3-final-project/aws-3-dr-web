import { useEffect, useState } from 'react'
import { formatTime, pad } from '@/shared/utils/datetime'
import { STEPS } from './steps'

const RTO_MINUTES = 30
const RPO_MINUTES = 15

export function MetricsPanel({ status, clockOffset }) {
  const { incidentStartedAt, recoveredAt, lastBackupAt, completedSteps, mode } = status
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  let elapsed = '-'
  let late = false
  let lag = '-'
  let rpo = ''
  let lagColor = 'mint'
  if (incidentStartedAt) {
    const start = Date.parse(incidentStartedAt)
    const end = recoveredAt ? Date.parse(recoveredAt) : now + clockOffset
    const seconds = Math.max(0, Math.floor((end - start) / 1000))
    elapsed = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':')
    late = seconds > RTO_MINUTES * 60

    if (lastBackupAt) {
      const gap = Math.max(0, Math.floor((start - Date.parse(lastBackupAt)) / 1000))
      lag = `${Math.floor(gap / 60)}분${gap % 60 ? ` ${gap % 60}초` : ''}`
      const exceeded = gap > RPO_MINUTES * 60
      rpo = exceeded ? ' · 초과' : ' · 충족'
      if (exceeded) lagColor = 'red'
    } else {
      lag = '확인 불가'
      lagColor = 'gray'
    }
  }

  return (
    <section>
      <h2>복구 지표</h2>
      <div className="metrics">
        <div>
          <small>{recoveredAt ? '복구 소요 시간' : '장애 경과 시간'}</small>
          <b className={late ? 'red' : 'mint'}>{elapsed}</b>
          <small>RTO 목표 {RTO_MINUTES}분</small>
        </div>
        <div>
          <small>복구 시점 차이</small>
          <b className={lagColor}>{lag}</b>
          <small>RPO 목표 {RPO_MINUTES}분{rpo}</small>
        </div>
      </div>
      <progress value={completedSteps} max={STEPS.length} aria-label="전환 진행률" />
      <p className="muted">
        최근 백업　{lastBackupAt ? `${formatTime(lastBackupAt)} KST` : '확인 불가'}
        {mode === 'SIMULATION' && <><br />모든 수치와 실행 결과는 시연용입니다.</>}
      </p>
    </section>
  )
}
