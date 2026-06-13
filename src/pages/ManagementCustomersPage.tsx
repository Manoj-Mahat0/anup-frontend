import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/management.css';
interface Customer {
  id: number;
  code: string;
  name: string;
  tax_number: string;
  address: string;
  street: string;
  city: string;
  postal_code: string;
  phone: string;
  email: string;
}

const STORAGE_KEY = 'greenstock_customers';

const defaultCustomers = (): Customer[] => [
  { id: 1, code: '1', name: 'Walk-in customer', tax_number: '', address: '', street: '', city: '', postal_code: '', phone: '', email: '' },
];

export default function ManagementCustomersPage() {
  const { isAdmin } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(1);
  const [panel, setPanel] = useState(false);
  const [form, setForm] = useState<Customer>(defaultCustomers()[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    setCustomers(saved ? JSON.parse(saved) : defaultCustomers());
  }, []);

  const saveToStorage = (list: Customer[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setCustomers(list);
  };

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.code.includes(search),
  );

  const openAdd = () => {
    setForm({ id: 0, code: String(customers.length + 1), name: '', tax_number: '', address: '', street: '', city: '', postal_code: '', phone: '', email: '' });
    setPanel(true);
    setError('');
  };

  const openEdit = () => {
    const c = customers.find((x) => x.id === selectedId);
    if (!c) return;
    setForm({ ...c });
    setPanel(true);
    setError('');
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Enter customer or supplier name'); return; }
    let list = [...customers];
    if (form.id) list = list.map((c) => (c.id === form.id ? form : c));
    else list.push({ ...form, id: Date.now() });
    saveToStorage(list);
    setSelectedId(form.id || list[list.length - 1].id);
    setPanel(false);
  };

  const handleDelete = () => {
    if (!selectedId || selectedId === 1) return;
    if (!confirm('Delete this customer?')) return;
    saveToStorage(customers.filter((c) => c.id !== selectedId));
    setSelectedId(1);
  };

  const tools = [
    { icon: '↻', label: 'Refresh', action: () => {} },
    { icon: '+', label: 'Add', action: openAdd, primary: true },
    { icon: '✎', label: 'Edit', action: openEdit, disabled: !selectedId },
    { icon: '🗑', label: 'Delete', action: handleDelete, disabled: !selectedId || selectedId === 1 },
    { icon: '📥', label: 'Import', action: () => {} },
    { icon: '📤', label: 'Export', action: () => {} },
    { icon: '?', label: 'Help', action: () => {} },
  ];

  return (
    <div className="mgmt-screen mgmt-customers">
      <div className="mgmt-prod-toolbar">
        {tools.map((t) => (
          <button key={t.label} className={`mgmt-prod-tool-btn ${t.primary ? 'primary' : ''}`}
            disabled={!!t.disabled} onClick={() => t.action()} title={t.label}>
            <span className="mgmt-prod-tool-icon">{t.icon}</span><span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mgmt-customers-body">
        <div className="mgmt-customers-list">
          <div className="mgmt-prod-search" style={{ margin: '0.75rem' }}>
            <span>🔍</span>
            <input placeholder="Search customers & suppliers" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <table className="mgmt-prod-table">
            <thead><tr><th>Code</th><th>Name</th><th>Tax number</th><th>Address</th></tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className={selectedId === c.id ? 'selected' : ''} onClick={() => setSelectedId(c.id)}>
                  <td>{c.code}</td><td>{c.name}</td><td>{c.tax_number || '—'}</td><td>{c.address || c.city || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {panel && (
          <aside className="mgmt-prod-panel">
            <div className="mgmt-prod-panel-head">
              <span>{form.id ? 'Edit customer / supplier' : 'New customer / supplier'}</span>
              <button onClick={() => setPanel(false)}>›</button>
            </div>
            <form className="mgmt-prod-panel-form" onSubmit={handleSave}>
              {error && <div className="alert alert-error">{error}</div>}
              {!form.name.trim() && <div className="mgmt-tooltip-inline">Enter name. Enter customer or supplier name.</div>}
              <div className="mgmt-field"><label>Name *</label>
                <input className={!form.name.trim() ? 'invalid' : ''} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="mgmt-field"><label>Code</label>
                <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
              <div className="mgmt-field"><label>Tax number</label>
                <input value={form.tax_number} onChange={(e) => setForm({ ...form, tax_number: e.target.value })} /></div>
              <div className="mgmt-field"><label>Street name</label>
                <textarea rows={2} value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} /></div>
              <div className="mgmt-field"><label>Postal code</label>
                <input value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} /></div>
              <div className="mgmt-field"><label>City</label>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
              <div className="mgmt-field"><label>Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="mgmt-field"><label>Email</label>
                <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="mgmt-prod-panel-footer">
                <button type="submit" className="mgmt-save-btn" disabled={!isAdmin || !form.name.trim()}>✓ Save</button>
                <button type="button" className="mgmt-cancel-btn" onClick={() => setPanel(false)}>✕ Cancel</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
