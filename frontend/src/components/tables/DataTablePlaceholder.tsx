export interface DataTablePlaceholderProps {
  columns: string[];
  emptyMessage?: string;
}

/**
 * Reusable table skeleton for placeholder pages in Phase 1.
 * No invented metrics or mock rows are displayed.
 */
export function DataTablePlaceholder({
  columns,
  emptyMessage = 'No data loaded. Backend integration will be implemented in this module phase.',
}: DataTablePlaceholderProps) {
  return (
    <div className="sc-table-wrapper">
      <table className="sc-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              colSpan={columns.length}
              style={{
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                padding: 'var(--space-8)',
              }}
            >
              {emptyMessage}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
