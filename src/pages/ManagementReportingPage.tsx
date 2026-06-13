import { useState } from 'react';

const REPORTS = [
  { group: 'Sales', items: ['Products', 'Product groups', 'Customers', 'Tax rates', 'Users', 'Item list', 'Payment types', 'Payment types by users', 'Refunds', 'Invoice list', 'Daily sales', 'Hourly sales', 'Profit & margin', 'Sales by discount', 'Voided sales'] },
  { group: 'Stock', items: ['Stock levels', 'Stock movements', 'Low stock report'] },
];

export default function ManagementReportingPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('Payment types by users');
  const [dateFrom, setDateFrom] = useState('01-06-2026');
  const [dateTo, setDateTo] = useState('05-06-2026');

  const filtered = REPORTS.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.toLowerCase().includes(search.toLowerCase())),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mgmt-screen mgmt-reporting">
      <div className="mgmt-report-left">
        <div className="mgmt-report-search-head">Select report</div>
        <div className="mgmt-prod-search" style={{ margin: '0.5rem 1rem' }}>
          <span>🔍</span>
          <input placeholder="Search reports" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="mgmt-report-list">
          {filtered.map((g) => (
            <div key={g.group}>
              <div className="mgmt-report-group">{g.group}</div>
              {g.items.map((item) => (
                <button
                  key={item}
                  className={`mgmt-report-item ${selected === item ? 'active' : ''}`}
                  onClick={() => setSelected(item)}
                >
                  <span>📄</span> {item}
                  {item === 'Payment types by users' && <span className="mgmt-star">★</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mgmt-report-right">
        <h3>Filters</h3>
        {['Customers & suppliers', 'User', 'Cash register', 'Product', 'Product group'].map((f) => (
          <div className="mgmt-field" key={f}>
            <label>{f}</label>
            <select defaultValue="all"><option value="all">All</option></select>
          </div>
        ))}
        <label className="mgmt-check-label">
          <input type="checkbox" defaultChecked /> Include subgroups
        </label>
        <div className="mgmt-field">
          <label>Date range</label>
          <div className="mgmt-date-range">
            <span>📅</span>
            <input value={`${dateFrom} - ${dateTo}`} onChange={(e) => {
              const parts = e.target.value.split(' - ');
              if (parts[0]) setDateFrom(parts[0]);
              if (parts[1]) setDateTo(parts[1]);
            }} />
          </div>
        </div>
        <div className="mgmt-report-actions">
          <button className="mgmt-report-btn primary">🔍 Show report</button>
          <button className="mgmt-report-btn">🖨 Print</button>
          <button className="mgmt-report-btn">📊 Excel</button>
          <button className="mgmt-report-btn">📄 PDF</button>
        </div>
        <div className="mgmt-report-preview">
          <p>Selected: <strong>{selected}</strong></p>
          <p className="mgmt-no-data">Click "Show report" to generate data for {dateFrom} — {dateTo}</p>
        </div>
      </div>
    </div>
  );
}
