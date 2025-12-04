import React from 'react';

export default function DataTable({ columns, data, actions }: { columns: any[]; data: any[]; actions?: (row:any)=>JSX.Element }) {
  return (
    <table className="table">
      <thead>
        <tr>{columns.map((c, i) => <th key={i}>{c.label}</th>)}</tr>
      </thead>
      <tbody>
        {data.map((row, idx) => (
          <tr key={idx}>
            {columns.map((c, i) => <td key={i}>{c.render ? c.render(row) : row[c.field]}</td>)}
            {actions && <td>{actions(row)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
