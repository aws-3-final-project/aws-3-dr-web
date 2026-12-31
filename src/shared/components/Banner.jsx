export function Banner({ title, detail, ok }) {
  return (
    <div className={ok ? 'row alert ok' : 'row alert'} role="status">
      <b>●　{title}</b>
      <span>{detail}</span>
    </div>
  )
}
