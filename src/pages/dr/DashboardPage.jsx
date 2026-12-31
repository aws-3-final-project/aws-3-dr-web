import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { drApi } from '@/api/dr'
import { ConfirmDialog } from '@/features/dr/ConfirmDialog'
import { ControlPanel } from '@/features/dr/ControlPanel'
import { LogPanel } from '@/features/dr/LogPanel'
import { MetricsPanel } from '@/features/dr/MetricsPanel'
import { StatusBanner } from '@/features/dr/StatusBanner'
import { TrafficPanel } from '@/features/dr/TrafficPanel'
import { incidentOf } from '@/features/dr/steps'
import { Banner } from '@/shared'

export function DashboardPage() {
  const { status, error, pending, clockOffset, act } = useOutletContext()
  const [dialog, setDialog] = useState(null) // { step }, { declare: true }, { reset: true }
  const [actionError, setActionError] = useState('')

  // 상태가 바뀌면 이전 요청의 실패 문구를 지운다
  const progress = `${status?.incidentStartedAt}/${status?.completedSteps}/${status?.running?.step}`
  useEffect(() => setActionError(''), [progress])

  async function confirm() {
    let request = () => drApi.runStep(dialog.step)
    if (dialog.reset) request = drApi.reset
    else if (dialog.declare) request = drApi.declareIncident
    setDialog(null)
    setActionError(await act(request))
  }

  const locked = pending || Boolean(error)
  const incident = status && incidentOf(status)

  return (
    <>
      <div className="row">
        <div>
          <span className="label">DISASTER RECOVERY</span>
          <h1>재해 복구 대시보드</h1>
        </div>
        <div className="row">
          {incident && !incident.open && (
            <button type="button" className={incident.suspected ? 'danger' : undefined} disabled={locked}
              onClick={() => setDialog({ declare: true })}>
              장애 선언
            </button>
          )}
          {status?.mode === 'SIMULATION' && (
            <button type="button" disabled={locked} onClick={() => setDialog({ reset: true })}>
              ↺　시연 초기화
            </button>
          )}
        </div>
      </div>
      {status ? (
        <>
          <StatusBanner status={status} error={error} actionError={actionError} />
          <div className="grid">
            <TrafficPanel status={status} />
            <ControlPanel status={status} locked={locked} onRun={(step) => setDialog({ step })} />
          </div>
          <div className="grid">
            <LogPanel logs={status.logs} />
            <MetricsPanel status={status} clockOffset={clockOffset} />
          </div>
        </>
      ) : (
        <Banner title={error ? '상태를 불러오지 못했습니다' : '상태를 불러오는 중입니다'} detail={error} ok={!error} />
      )}
      {dialog && (
        <ConfirmDialog dialog={dialog} mode={status.mode} onCancel={() => setDialog(null)} onConfirm={confirm} />
      )}
    </>
  )
}
