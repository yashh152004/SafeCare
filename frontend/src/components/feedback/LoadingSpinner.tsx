/** Grey placeholder lines shown while data is on its way. */
export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="sc-loading" role="status" aria-live="polite">
      <div className="sc-skeleton" aria-hidden="true" />
      <div className="sc-skeleton" aria-hidden="true" />
      <div className="sc-skeleton" aria-hidden="true" />
      <span className="sc-loading__label">{label}</span>
    </div>
  );
}
