function DataTable({ columns = [], rows = [] }) {
  return (
    <div className="glass-panel overflow-x-auto rounded-2xl">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {columns.map((column) => <th key={column.key} scope="col" className="px-5 py-4 text-sm font-semibold text-[var(--text-primary)]">{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row._id || rowIndex} className="border-b border-[var(--border)] last:border-0">
              {columns.map((column) => (
                <td key={column.key} className="px-5 py-4 text-sm text-[var(--text-secondary)]">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={columns.length} className="px-5 py-8 text-center text-[var(--text-secondary)]">No records to show.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
