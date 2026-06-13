import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Modal from '../components/Modal';
import { api } from '../services/api';
import type { BillFormat, Company } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BillFormatPage() {
  const { isAdmin } = useAuth();
  const [formats, setFormats] = useState<BillFormat[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [preview, setPreview] = useState<BillFormat | null>(null);
  const [form, setForm] = useState({
    name: '', header_text: 'TAX INVOICE', footer_text: 'Thank you!',
    show_logo: 1, show_tax: 1, show_discount: 1, paper_size: 'A4', is_default: 0,
  });
  const [error, setError] = useState('');

  const load = async () => {
    const [f, c] = await Promise.all([api.getBillFormats(), api.getCompany()]);
    setFormats(f);
    setCompany(c);
    if (f.length && !preview) setPreview(f.find((x) => x.is_default) || f[0]);
  };

  useEffect(() => { load().catch(console.error); }, []);

  const openAdd = () => {
    setEditId(null);
    setForm({ name: '', header_text: 'TAX INVOICE', footer_text: 'Thank you!', show_logo: 1, show_tax: 1, show_discount: 1, paper_size: 'A4', is_default: 0 });
    setModal(true);
  };

  const openEdit = (f: BillFormat) => {
    setEditId(f.id);
    setForm({
      name: f.name,
      header_text: f.header_text || 'TAX INVOICE',
      footer_text: f.footer_text || 'Thank you!',
      show_logo: f.show_logo,
      show_tax: f.show_tax,
      show_discount: f.show_discount,
      paper_size: f.paper_size,
      is_default: f.is_default,
    });
    setModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.updateBillFormat(editId, form);
      else await api.createBillFormat(form);
      setModal(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Bill Design Format</h2>
        <p>Configure invoice and bill templates</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="toolbar">
            <h3>Formats</h3>
            {isAdmin && <button className="btn btn-primary" onClick={openAdd}>+ Add Format</button>}
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Paper</th><th>Default</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {formats.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>{f.paper_size}</td>
                    <td>{f.is_default ? <span className="badge badge-success">Default</span> : '-'}</td>
                    <td className="action-btns">
                      <button className="btn btn-secondary btn-sm" onClick={() => setPreview(f)}>Preview</button>
                      {isAdmin && <>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(f)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={async () => { if (confirm('Delete?')) { await api.deleteBillFormat(f.id); load(); } }}>Delete</button>
                      </>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Bill Preview</h3>
          {preview && (
            <div className="bill-preview">
              {preview.show_logo ? <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>[LOGO]</div> : null}
              <div className="bill-header">
                <strong>{company?.name || 'Company Name'}</strong><br />
                {company?.address}<br />
                {company?.phone} | GSTIN: {company?.gstin}
                <h2 style={{ marginTop: '0.5rem' }}>{preview.header_text}</h2>
              </div>
              <table style={{ width: '100%', fontSize: '0.8rem' }}>
                <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
                <tbody>
                  <tr><td>Sample Product</td><td>2</td><td>₹500</td><td>₹1000</td></tr>
                  <tr><td>Another Item</td><td>1</td><td>₹350</td><td>₹350</td></tr>
                </tbody>
              </table>
              {preview.show_discount ? <p style={{ textAlign: 'right' }}>Discount: -₹50</p> : null}
              {preview.show_tax ? <p style={{ textAlign: 'right' }}>Tax (18%): ₹234</p> : null}
              <p style={{ textAlign: 'right', fontWeight: 'bold' }}>Total: ₹1534</p>
              <div className="bill-footer">{preview.footer_text}</div>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <Modal title={editId ? 'Edit Format' : 'Add Format'} onClose={() => setModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Header Text</label>
              <input className="form-control" value={form.header_text} onChange={(e) => setForm({ ...form, header_text: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Footer Text</label>
              <input className="form-control" value={form.footer_text} onChange={(e) => setForm({ ...form, footer_text: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Paper Size</label>
                <select className="form-control" value={form.paper_size} onChange={(e) => setForm({ ...form, paper_size: e.target.value })}>
                  <option>A4</option><option>A5</option><option>Thermal 80mm</option>
                </select>
              </div>
              <div className="form-group">
                <label><input type="checkbox" checked={!!form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked ? 1 : 0 })} /> Set as Default</label>
              </div>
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
