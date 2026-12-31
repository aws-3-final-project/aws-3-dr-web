import { formatTime } from '@/shared/utils/datetime'

export function LogPanel({ logs }) {
  return (
    <section>
      <div className="row">
        <h2>작업 이력</h2>
        <small>KST · 최신순</small>
      </div>
      <div className="logs">
        {logs.map(({ at, message }, index) => (
          <div className="log" key={logs.length - index}><time dateTime={at}>{formatTime(at)}</time>{message}</div>
        ))}
      </div>
    </section>
  )
}
