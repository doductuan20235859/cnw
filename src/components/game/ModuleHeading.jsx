export default function ModuleHeading({ icon: Icon, title, description }) {
  return (
    <header className="module-heading">
      <span className="module-icon"><Icon size={24} /></span>
      <div><h1>{title}</h1><p>{description}</p></div>
    </header>
  )
}
