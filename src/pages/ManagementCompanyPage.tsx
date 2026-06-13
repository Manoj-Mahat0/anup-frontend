import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

type CompanyTab = 'data' | 'void' | 'logo' | 'reset';

export default function ManagementCompanyPage() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState<CompanyTab>('data');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', tax_number: '', street: '', building: '', district: '', postal_code: '',
    city: '', state: '', country: 'India', phone: '', email: '',
    bank_account: '', bank_details: '', address: '', gstin: '', website: '',
  });

  useEffect(() => {
    api.getCompany().then((c) => {
      if (c) setForm((f) => ({
        ...f, name: c.name, phone: c.phone || '', email: c.email || '',
        gstin: c.gstin || '', website: c.website || '', address: c.address || '',
        tax_number: c.gstin || '', street: c.address || '',
      }));
    }).catch(console.error);
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!form.name.trim()) { setError('Company name is required'); return; }
    if (!form.country.trim()) { setError('Country is required'); return; }
    setError('');
    try {
      await api.updateCompany({
        name: form.name, phone: form.phone, email: form.email,
        gstin: form.tax_number || form.gstin, website: form.website,
        address: [form.street, form.building, form.district, form.city, form.state, form.postal_code].filter(Boolean).join(', '),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="mgmt-screen mgmt-company">
      <div className="mgmt-company-tabs">
        {([
          { id: 'data' as const, label: 'Company data' },
          { id: 'void' as const, label: 'Void reasons' },
          { id: 'logo' as const, label: 'My logo' },
          { id: 'reset' as const, label: 'Reset database' },
        ]).map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'data' && (
        <>
          <div className="mgmt-prod-toolbar" style={{ borderBottom: 'none' }}>
            <button type="submit" form="company-form" className="mgmt-prod-tool-btn" disabled={!isAdmin} title="Save">
              <span className="mgmt-prod-tool-icon">✓</span><span>Save</span>
            </button>
            <button className="mgmt-prod-tool-btn" title="Help"><span className="mgmt-prod-tool-icon">?</span><span>Help</span></button>
          </div>

          <form id="company-form" className="mgmt-company-form" onSubmit={handleSave}>
            <h3>My company data</h3>
            {error && <div className="alert alert-error">{error}</div>}
            {saved && <div className="alert alert-success">Company data saved!</div>}

            {[
              { key: 'name', label: 'Name *' },
              { key: 'tax_number', label: 'Tax number' },
              { key: 'street', label: 'Street name', textarea: true },
              { key: 'building', label: 'Building number' },
              { key: 'district', label: 'District' },
              { key: 'postal_code', label: 'Postal code' },
              { key: 'city', label: 'City' },
              { key: 'state', label: 'State / Province' },
              { key: 'phone', label: 'Phone number' },
              { key: 'email', label: 'Email' },
            ].map((field) => (
              <div className="mgmt-company-row" key={field.key}>
                <label>{field.label}</label>
                {'textarea' in field ? (
                  <textarea rows={2} className={field.key === 'name' && !form.name ? 'invalid' : ''}
                    value={form[field.key as keyof typeof form] as string}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} disabled={!isAdmin} />
                ) : (
                  <input className={field.key === 'name' && !form.name ? 'invalid' : ''}
                    value={form[field.key as keyof typeof form] as string}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} disabled={!isAdmin} />
                )}
              </div>
            ))}

            <div className="mgmt-company-row">
              <label>Country *</label>
              <select className={!form.country ? 'invalid' : ''} value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })} disabled={!isAdmin}>
                <option value="">Select country</option>
                <option value="India">India</option>
                <option value="USA">USA</option>
                <option value="UK">UK</option>
              </select>
            </div>

            <hr className="mgmt-divider" />
            <h4>Bank account</h4>
            <div className="mgmt-company-row">
              <label>Bank acc. number</label>
              <input value={form.bank_account} onChange={(e) => setForm({ ...form, bank_account: e.target.value })} disabled={!isAdmin} />
            </div>
            <div className="mgmt-company-row">
              <label>Bank details</label>
              <textarea rows={3} value={form.bank_details} onChange={(e) => setForm({ ...form, bank_details: e.target.value })} disabled={!isAdmin} />
            </div>

            <hr className="mgmt-divider" />
            <h4>Logo</h4>
            <div className="mgmt-logo-placeholder">Upload company logo — coming soon</div>
          </form>
        </>
      )}

      {tab === 'void' && (
        <div className="mgmt-prod-tab-placeholder" style={{ padding: '2rem' }}>
          <h3>Void reasons</h3>
          <p>Configure reasons for voiding orders: Wrong item, Customer cancelled, Price error, etc.</p>
          <button className="btn btn-secondary btn-sm">+ Add reason</button>
        </div>
      )}

      {tab === 'logo' && (
        <div className="mgmt-prod-tab-placeholder" style={{ padding: '2rem' }}>
          <div className="mgmt-image-placeholder">🖼</div>
          <p>Upload your company logo for bills and receipts.</p>
          <label className="mgmt-browse-btn" style={{ display: 'inline-block', width: 'auto', padding: '0.5rem 1.5rem' }}>
            Browse<input type="file" accept="image/*" hidden />
          </label>
        </div>
      )}

      {tab === 'reset' && (
        <div className="mgmt-prod-tab-placeholder" style={{ padding: '2rem' }}>
          <h3 style={{ color: 'var(--danger)' }}>Reset database</h3>
          <p>This will permanently delete all data. Use with extreme caution.</p>
          {isAdmin && <button className="btn btn-danger" onClick={() => alert('Contact administrator to reset database.')}>Reset database</button>}
        </div>
      )}
    </div>
  );
}
