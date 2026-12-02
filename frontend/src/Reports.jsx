import { useEffect, useState } from 'react';
import { api } from './api.js';
import { reports } from './config.js';

export default function Reports() {
  const [current, setCurrent] = useState(reports[0]);
  const [contentId, setContentId] = useState(2);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api
      .report(current.key, contentId)
      .then(setRows)
      .catch((e) => { setRows([]); setError(e.message); });
  }, [current, contentId]);

  const columns = rows.length ? Object.keys(rows[0]) : [];

  return (
    <section>
      <h2>Reports</h2>
      <div className="tabs">
        {reports.map((r) => (
          <button key={r.key} className={r.key === current.key ? '' : 'secondary'} onClick={() => setCurrent(r)}>
            {r.label}
          </button>
        ))}
      </div>

      {current.needsId && (
        <label className="inline">
          Content ID
          <input type="number" min="1" value={contentId} onChange={(e) => setContentId(e.target.value)} />
        </label>
      )}

      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>{columns.map((c) => <td key={c}>{String(row[c] ?? '')}</td>)}</tr>
            ))}
            {!rows.length && <tr><td>No data.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
