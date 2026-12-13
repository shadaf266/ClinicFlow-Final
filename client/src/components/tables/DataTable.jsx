export default function DataTable({ columns = [], rows = [], rowKey = "_id", emptyMessage = "No records found.", loading = false }) {
  if (loading) return <div className="empty-state" role="status">Loading...</div>;
  if (!rows.length) return <div className="empty-state">{emptyMessage}</div>;
  return <div className="table-wrap"><table className="table"><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={row[rowKey] || index}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "—"}</td>)}</tr>)}</tbody></table></div>;
}
