import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Modal from '../components/Modal';
import { api } from '../services/api';
import type { DiscountTax } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DiscountTaxPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<DiscountTax[]>([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '', type: 'tax' as 'tax' | 'discount', value: 0, value_type: 'percentage' as 'percentage' | 'fixed',
  });
  const [error, setError] = useState('');

  const load = () => api.getDiscountTaxes().then(setItems);
  useEffect(() => { load().catch(console.error); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.updateDiscountTax(editId, form);
      else await api.createDiscountTax(form);
      setModal(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  const taxes = items.filter((i) => i.type === 'tax');
  const discounts = items.filter((i) => i.type === 'discount');

  const renderTable = (list: DiscountTax[]) => (
    <table className="data-table">
      <thead><tr><th>Name</th><th>Value</th><th>Type</th>{isAdmin && <th>Actions</th>}</tr></thead>
      <tbody>
        {list.map((i) => (
          <tr key={i.id}>
            <td>{i.name}</td>
            <td>{i.value}{i.value_type === 'percentage' ? '%' : ' ₹'}</td>
            <td><span className="badge badge-success">{i.value_type}</span></td>
            {isAdmin && <td className="action-btns">
              <button className="btn btn-secondary btn-sm" onClick={() => { setEditId(i.id); setForm({ name: i.name, type: i.type, value: Number(i.value), value_type: i.value_type }); setModal(true); }}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={async () => { if (confirm('Delete?')) { await api.deleteDiscountTax(i.id); load(); } }}>Delete</button>
            </td>}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div>
      <div className="page-header">
        <h2>Discount & Tax</h2>
        <p>Configure tax rates and discount rules</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="toolbar">
            <h3>Tax Rates</h3>
            {isAdmin && <button className="btn btn-primary btn-sm" onClick={() => { setEditId(null); setForm({ name: '', type: 'tax', value: 0, value_type: 'percentage' }); setModal(true); }}>+ Add Tax</button>}
          </div>
          {renderTable(taxes)}
        </div>
        <div className="card">
          <div className="toolbar">
            <h3>Discounts</h3>
            {isAdmin && <button className="btn btn-primary btn-sm" onClick={() => { setEditId(null); setForm({ name: '', type: 'discount', value: 0, value_type: 'percentage' }); setModal(true); }}>+ Add Discount</button>}
          </div>
          {renderTable(discounts)}
        </div>
      </div>

      {modal && (
        <Modal title={editId ? 'Edit' : 'Add'} onClose={() => setModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select className="form-control" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'tax' | 'discount' })}>
                  <option value="tax">Tax</option>
                  <option value="discount">Discount</option>
                </select>
              </div>
              <div className="form-group">
                <label>Value Type</label>
                <select className="form-control" value={form.value_type} onChange={(e) => setForm({ ...form, value_type: e.target.value as 'percentage' | 'fixed' })}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Value</label>
              <input className="form-control" type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} required />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
