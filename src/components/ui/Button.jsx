import { Link } from 'react-router-dom'

export default function Button({ to, variant = 'primary', className = '', children, ...props }) {
  const classes = ['button', 'button--' + variant, className].filter(Boolean).join(' ')
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  return <button type="button" className={classes} {...props}>{children}</button>
}
