export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div
      className="sc-row"
      style={{ justifyContent: 'center', padding: 'var(--space-8)' }}
      role="status"
      aria-live="polite"
    >
      <div className="sc-spinner" />
      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        {label}
      </span>
    </div>
  );
}
