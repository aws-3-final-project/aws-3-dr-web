import { CLOUDS, HEALTH, TARGETS } from './labels'
import { incidentOf } from './steps'

const ICONS = {
  user: 'M4 21v-2a8 6 0 0 1 16 0v2 M12 3a4 4 0 1 0 .01 0',
  dns: 'M12 2a10 10 0 1 0 .01 0 M2 12h20 M12 2q-9 10 0 20q9-10 0-20',
  cloud: 'M6 19a5 5 0 0 1-1-10a7 7 0 0 1 14 1a4.5 4.5 0 0 1-1 9Z',
}

function Icon({ path }) {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

export function TrafficPanel({ status }) {
  const { target, infra } = status
  const { open, suspected } = incidentOf(status)
  let targetColor = 'mint'
  if (target === 'UNKNOWN') targetColor = 'gray'
  else if (target === 'AWS' && (open || suspected)) targetColor = 'red'

  return (
    <section>
      <div className="row">
        <h2>트래픽 경로</h2>
        <small>DNS 연결 대상 · {TARGETS[target]}</small>
      </div>
      <div className="route">
        <div className="node"><Icon path={ICONS.user} />사용자</div>
        <div className="wire">▶</div>
        <div className="node"><Icon path={ICONS.dns} />DNS</div>
        <div className="wire">▶</div>
        <div className={`node ${targetColor}`}><Icon path={ICONS.cloud} />{TARGETS[target]}</div>
      </div>
      <div className="row infra-head">
        <h2>인프라 상태</h2>
        <small>{CLOUDS[infra.cloud]}</small>
      </div>
      <div className="checks">
        {infra.items.map(({ name, status: value }) => {
          const health = HEALTH[value] ?? HEALTH.UNKNOWN
          return <div key={name}>{name}<b className={health.color}>● {health.text}</b></div>
        })}
      </div>
    </section>
  )
}
