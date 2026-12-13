export default function StatBar({ title, value, icon: Icon, tone, max = 100 }) {
  return (
    <div className={'stat stat--' + tone}>
      <div className="stat-label">
        <span>{Icon && <Icon size={15} aria-hidden="true" />} {title}</span>
        <span>{value}<span className="muted">/{max}</span></span>
      </div>
      <progress aria-label={title} value={value} max={max} />
    </div>
  )
}
