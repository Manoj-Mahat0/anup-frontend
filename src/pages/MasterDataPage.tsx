import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Modal from '../components/Modal';
import { api } from '../services/api';
import type { Category, Unit, Tag } from '../services/api';
import { useAuth } from '../context/AuthContext';

type Tab = 'categories' | 'units' | 'tags';

export default function MasterDataPage() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const load = async () => {
    const [c, u, t] = await Promise.all([api.getCategories(), api.getUnits(), api.getTags()]);
    setCategories(c);
    setUnits(u);
    setTags(t);
  };

  useEffect(() => { load().catch(console.error); }, []);

  const openAdd = () => {
    setEditId(null);
    setForm(tab === 'tags' ? { color: '#1a5c3a' } : {});
    setModal(true);
  };

  const openEdit = (item: Category | Unit | Tag) => {
    setEditId(item.id);
    setForm({ ...item } as unknown as Record<string, string>);
    setModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (tab === 'categories') {
        const data = { name: form.name, description: form.description || '', is_active: 1 };
        if (editId) await api.updateCategory(editId, data);
        else await api.createCategory(data);
      } else if (tab === 'units') {
        const data = { name: form.name, short_name: form.short_name, is_active: 1 };
        if (editId) await api.updateUnit(editId, data);
        else await api.createUnit(data);
      } else {
        const data = { name: form.name, color: form.color || '#1a5c3a', is_active: 1 };
        if (editId) await api.updateTag(editId, data);
        else await api.createTag(data);
      }
      setModal(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    if (tab === 'categories') await api.deleteCategory(id);
    else if (tab === 'units') await api.deleteUnit(id);
    else await api.deleteTag(id);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Master Data</h2>
        <p>Manage categories, units, and tags</p>
      </div>

      <div className="tabs">
        {(['categories', 'units', 'tags'] as Tab[]).map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="toolbar">
          <h3>{tab.charAt(0).toUpperCase() + tab.slice(1)}</h3>
          {isAdmin && <button className="btn btn-primary" onClick={openAdd}>+ Add New</button>}
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                {tab === 'categories' && <th>Description</th>}
                {tab === 'units' && <th>Short Name</th>}
                {tab === 'tags' && <th>Color</th>}
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {tab === 'categories' && categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td><td>{c.name}</td><td>{c.description}</td>
                  {isAdmin && <td className="action-btns">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>}
                </tr>
              ))}
              {tab === 'units' && units.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.name}</td><td>{u.short_name}</td>
                  {isAdmin && <td className="action-btns">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>Delete</button>
                  </td>}
                </tr>
              ))}
              {tab === 'tags' && tags.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td><td>{t.name}</td>
                  <td><span style={{ color: t.color }}>● {t.color}</span></td>
                  {isAdmin && <td className="action-btns">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>Delete</button>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={editId ? 'Edit' : 'Add New'} onClose={() => setModal(false)}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            {tab === 'categories' && (
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            )}
            {tab === 'units' && (
              <div className="form-group">
                <label>Short Name</label>
                <input className="form-control" value={form.short_name || ''} onChange={(e) => setForm({ ...form, short_name: e.target.value })} required />
              </div>
            )}
            {tab === 'tags' && (
              <div className="form-group">
                <label>Color</label>
                <input className="form-control" type="color" value={form.color || '#1a5c3a'} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </div>
            )}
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
