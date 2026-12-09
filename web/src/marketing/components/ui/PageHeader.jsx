export default function PageHeader({ title, children, align = 'left' }) {
  return (
    <header className={`page-header page-header-${align}`}>
      <h1>{title}</h1>
      {children && <p className="lead">{children}</p>}
    </header>
  );
}
