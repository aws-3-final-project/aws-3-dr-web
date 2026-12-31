import { STEPS } from './steps'

export function ControlPanel({ status, locked, onRun }) {
  const { completedSteps: done, running, failed, incidentStartedAt } = status

  function mark(index) {
    if (index < done) return '✓'
    if (running?.step === index + 1) return '•••'
    if (failed?.step === index + 1) return '↻'
    return index === done && incidentStartedAt ? '→' : ''
  }

  return (
    <section>
      <div className="row">
        <h2>전환 제어</h2>
        <span className="label">{done} / {STEPS.length}</span>
      </div>
      <div className="actions">
        {STEPS.map(({ title }, index) => {
          const enabled = index === done && incidentStartedAt && !running && !locked
          return (
            <button key={title} type="button" disabled={!enabled} className={enabled ? 'primary' : undefined}
              onClick={() => onRun(index + 1)}>
              <span>0{index + 1}　{title}</span>
              <span>{mark(index)}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
