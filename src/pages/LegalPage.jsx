export default function LegalPage({ title, children }) {
  return (
    <div className="page page--legal">
      <div className="container container--narrow">
        <h1>{title}</h1>
        <div className="legal-content">{children}</div>
      </div>
    </div>
  );
}
