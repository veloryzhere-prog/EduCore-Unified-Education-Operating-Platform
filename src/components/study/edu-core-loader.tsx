export function LoadingPill({
  label = 'Loading your workspace',
  detail = 'Just a moment...'
}: {
  label?: string;
  detail?: string;
}) {
  return (
    <div className="ec-loading-pill" role="status" aria-live="polite" aria-atomic="true" aria-busy="true">
      <span className="ec-loading-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="ec-loading-copy">
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
    </div>
  );
}

export function LoadingScreen() {
  return (
    <main id="main" className="ec-loading-screen">
      <LoadingPill />
    </main>
  );
}
