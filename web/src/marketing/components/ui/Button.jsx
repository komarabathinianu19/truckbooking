import { Link } from 'react-router-dom';

// variant: primary | secondary | ghost. Renders a router Link when `to` is set.
export default function Button({ variant = 'primary', size = 'md', to, className = '', children, ...rest }) {
  const cls = `btn btn-${variant} btn-${size} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}
