export default function Panel({ title, action, children, className = '' }) {
  return (
    <section className={'panel ' + className}>
      <header className="panel-heading">
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
