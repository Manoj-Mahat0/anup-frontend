import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../services/api';
import type { PaymentMode } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface PaymentRow extends PaymentMode {
  position: number;
  code: string;
  enabled: boolean;
  quick_payment: boolean;
  customer_required: boolean;
  change_allowed: boolean;
  mark_paid: boolean;
  print_receipt: boolean;
  shortcut: string;
}

const toRow = (m: PaymentMode, i: number): PaymentRow => ({
  ...m,
  position: i + 1,
  code: m.name.toLowerCase().replace(/\s/g, '_'),
  enabled: true,
  quick_payment: true,
  customer_required: false,
  change_allowed: m.name.toLowerCase() === 'cash',
  mark_paid: true,
  print_receipt: true,
  shortcut: i === 0 ? 'F12' : '',
});

export default function ManagementPaymentTypesPage() {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [panel, setPanel] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = () => api.getPaymentModes().then((m) => setRows(m.map(toRow)));
  useEffect(() => { load().catch(console.error); }, []);

  const openNew = () => { setEditId(null); setForm({ name: '', description: '' }); setPanel(true); setError(''); };
  const openEdit = () => {
    const r = rows.find((x) => x.id === selectedId);
    if (!r) return;
    setEditId(r.id);
    setForm({ name: r.name, description: r.description || '' });
    setPanel(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      if (editId) await api.updatePaymentMode(editId, form);
      else await api.createPaymentMode(form);
      setPanel(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  const deleteRow = async () => {
    if (!selectedId || !confirm('Delete payment type?')) return;
    await api.deletePaymentMode(selectedId);
    setSelectedId(null);
    load();
  };

  const Check = ({ on }: { on: boolean }) => <span className="mgmt-check">{on ? '✓' : ''}</span>;

  return (
    <div className="mgmt-screen">
      <div className="mgmt-prod-toolbar">
        {[
          { icon: '↻', label: 'Refresh', action: load },
          { icon: '+', label: 'New payment type', action: openNew, primary: true, disabled: !isAdmin },
          { icon: '✎', label: 'Edit', action: openEdit, disabled: !isAdmin || !selectedId },
          { icon: '🗑', label: 'Delete', action: deleteRow, disabled: !isAdmin || !selectedId },
          { icon: '?', label: 'Help', action: () => {} },
        ].map((t) => (
          <button key={t.label} className={`mgmt-prod-tool-btn ${t.primary ? 'primary' : ''}`}
            disabled={!!t.disabled} onClick={() => t.action()} title={t.label}>
            <span className="mgmt-prod-tool-icon">{t.icon}</span><span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mgmt-stock-table-wrap">
        <table className="mgmt-stock-table mgmt-payment-table">
          <thead>
            <tr>
              <th>Name</th><th>Position</th><th>Code</th><th>Enabled</th><th>Quick payment</th>
              <th>Customer required</th><th>Change allowed</th><th>Mark transaction as paid</th><th>Print receipt</th><th>Shortcut key</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={selectedId === r.id ? 'selected' : ''} onClick={() => setSelectedId(r.id)}>
                <td>{r.name}</td><td>{r.position}</td><td>{r.code}</td>
                <td><Check on={r.enabled} /></td><td><Check on={r.quick_payment} /></td>
                <td><Check on={r.customer_required} /></td><td><Check on={r.change_allowed} /></td>
                <td><Check on={r.mark_paid} /></td><td><Check on={r.print_receipt} /></td><td>{r.shortcut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {panel && (
        <div className="modal-overlay" onClick={() => setPanel(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editId ? 'Edit payment type' : 'New payment type'}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={save}>
              <div className="form-group"><label>Name</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label>Description</label>
                <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setPanel(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
