export function StatusBadge({ value }) {
  return <span className={`badge ${value}`}>{value}</span>;
}

// Shows loading, error or empty text; otherwise shows the content.
export function DataState({ loading, error, isEmpty, emptyText, children }) {
  if (loading) return <p className="state">Loading…</p>;
  if (error) return <p className="state error" role="alert">{error}</p>;
  if (isEmpty) return <p className="state">{emptyText}</p>;
  return children;
}
