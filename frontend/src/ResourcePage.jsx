import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { resources } from './config.js';

export default function ResourcePage({ name }) {
  const config = resources[name];
  const [rows, setRows] = useState([]);
  const [refs, setRefs] = useState({}); // lookup data for foreign keys
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setRows(await api.list(name));
      const refNames = [...new Set(config.fields.filter((f) => f.type === 'ref').map((f) => f.ref))];
      const entries = await Promise.all(refNames.map(async (r) => [r, await api.list(r)]));
      setRefs(Object.fromEntries(entries));
    } catch (e) {
      setError(e.message);
    }
  }, [name, config]);

  useEffect(() => {
    setForm({});
    setEditingId(null);
    setError('');
    load();
  }, [load]);

  const refText = (field, value) => {
    const found = (refs[field.ref] || []).find((r) => r.id === value);
    return found ? `${found[field.refLabel]} (#${value})` : value;
  };

  const cell = (col, row) => {
    const field = config.fields.find((f) => f.name === col);
    return field?.type === 'ref' ? refText(field, row[col]) : String(row[col] ?? '');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api.update(name, editingId, form);
      else await api.create(name, form);
      setForm({});
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = (row) => {
    setEditingId(row.id);
    setForm(Object.fromEntries(config.fields.map((f) => [f.name, row[f.name] ?? ''])));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete ${name} #${row.id}?`)) return;
    setError('');
    try {
      await api.remove(name, row.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (field, value) => setForm((f) => ({ ...f, [field.name]: value }));

  return (
    <section>
      <h2>{config.label}</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={submit} className="card">
        <h3>{editingId ? `Edit #${editingId}` : 'New'}</h3>
        {config.fields.map((f) => (
          <label key={f.name}>
            {f.label}
            {f.type === 'textarea' ? (
              <textarea value={form[f.name] ?? ''} required={f.required} onChange={(e) => set(f, e.target.value)} />
            ) : f.type === 'select' ? (
              <select value={form[f.name] ?? ''} onChange={(e) => set(f, e.target.value)}>
                <option value="">(default)</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.type === 'ref' ? (
              <select
                value={form[f.name] ?? ''}
                required={f.required}
                onChange={(e) => set(f, Number(e.target.value))}
              >
                <option value="">Select...</option>
                {(refs[f.ref] || []).map((r) => (
                  <option key={r.id} value={r.id}>{r[f.refLabel]} (#{r.id})</option>
                ))}
              </select>
            ) : (
              <input type={f.type || 'text'} value={form[f.name] ?? ''} required={f.required} onChange={(e) => set(f, e.target.value)} />
            )}
          </label>
        ))}
        <div className="actions">
          <button type="submit">{editingId ? 'Save' : 'Create'}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm({}); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {config.columns.map((c) => <th key={c}>{c}</th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {config.columns.map((c) => <td key={c}>{cell(c, row)}</td>)}
                <td className="row-actions">
                  <button className="secondary" onClick={() => edit(row)}>Edit</button>
                  <button className="danger" onClick={() => remove(row)}>Delete</button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={config.columns.length + 1}>No records.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
