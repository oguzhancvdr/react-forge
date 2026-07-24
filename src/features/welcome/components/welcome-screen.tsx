export function WelcomeScreen() {
  return (
    <main className="app-shell">
      <div className="app-shell__content">
        <p className="app-shell__eyebrow">React architecture template</p>

        <h1>Architecture boundaries are active.</h1>

        <p>
          The dependency direction is:
          <strong> shared → features → app</strong>
        </p>
      </div>
    </main>
  );
}
