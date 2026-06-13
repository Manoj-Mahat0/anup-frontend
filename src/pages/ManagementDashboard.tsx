import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { RefreshCcw, LayoutTemplate, ChevronLeft, ChevronRight, Calendar, AlertTriangle, Package, Layers, TrendingUp } from 'lucide-react';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ManagementDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_products: 0,
    total_categories: 0,
    low_stock_items: 0,
    total_stock_value: 0,
  });
  const [salesCount, setSalesCount] = useState(0);
  const [showTip, setShowTip] = useState(true);

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  }).replace(/\//g, '-');

  useEffect(() => {
    api.getDashboardStats().then(setStats).catch(console.error);
    api.getStockTransactions()
      .then((txns) => setSalesCount(txns.filter((t) => t.transaction_type === 'out').length))
      .catch(console.error);
  }, []);

  return (
    <div className="mgmt-dashboard">
      <div className="page-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Welcome back! Here's what's happening with your inventory today.</p>
        </div>
      </div>

      <div className="card-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="label">Total Products</span>
            <Package size={20} color="var(--accent-bright)" />
          </div>
          <span className="value">{stats.total_products}</span>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="label">Categories</span>
            <Layers size={20} color="var(--accent-bright)" />
          </div>
          <span className="value">{stats.total_categories}</span>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="label">Low Stock</span>
            <AlertTriangle size={20} color={stats.low_stock_items > 0 ? "var(--warning)" : "var(--accent-bright)"} />
          </div>
          <span className="value" style={{ color: stats.low_stock_items > 0 ? 'var(--warning)' : undefined }}>
            {stats.low_stock_items}
          </span>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="label">Total Sales (Qty)</span>
            <TrendingUp size={20} color="var(--accent-bright)" />
          </div>
          <span className="value">{salesCount}</span>
        </div>
      </div>

      {/* Monthly Sales */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Monthly Sales — {new Date().getFullYear()}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sales volume grouped by month</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Refresh"><RefreshCcw size={16} /></button>
            <button className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Toggle View"><LayoutTemplate size={16} /></button>
            <button className="btn btn-secondary" style={{ padding: '0.5rem' }}><ChevronLeft size={16} /></button>
            <button className="btn btn-secondary" style={{ padding: '0.5rem' }}><ChevronRight size={16} /></button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '2rem', minHeight: '220px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            {showTip && stats.total_products === 0 && (
              <div style={{ position: 'absolute', top: '10%', left: '20%', background: 'var(--accent)', color: 'white', padding: '1rem', borderRadius: 'var(--radius)', zIndex: 10, maxWidth: '300px', boxShadow: 'var(--shadow-lg)' }} onClick={() => navigate('/management/products')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <strong>Get Started</strong>
                  <button style={{ color: 'white', background: 'none', border: 'none', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); setShowTip(false); }}>✕</button>
                </div>
                <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>Click here to open the products section and add some inventory to your store.</p>
              </div>
            )}
            <div style={{ display: 'flex', height: '200px', alignItems: 'flex-end', gap: '0.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', paddingBottom: '1.5rem', paddingRight: '0.5rem' }}>
                {[4, 3, 2, 1, 0].map((n) => <span key={n}>{n}</span>)}
              </div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', height: '100%' }}>
                {months.map((m) => (
                  <div key={m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                    <div style={{ width: '100%', maxWidth: '32px', background: 'var(--accent-light)', borderRadius: '4px 4px 0 0', minHeight: '2px', height: '2%', transition: 'height 0.5s ease' }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ width: '200px', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingTop: '1rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Total Sales</span>
              <span style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{salesCount}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Top month</span>
              <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>— 0.00</span>
            </div>
          </div>
        </div>
      </section>

      {/* Periodic Reports */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem' }}>Periodic Reports ({today} — {today})</h3>
          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Select date range"><Calendar size={18} /></button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.25rem', minHeight: '140px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 500, marginBottom: '0.5rem' }}>Top Products</h4>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.85rem' }}>No data to display</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.25rem', minHeight: '140px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 500, marginBottom: '0.5rem' }}>Hourly Sales</h4>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.85rem' }}>No data to display</div>
          </div>
          <div style={{ background: 'linear-gradient(145deg, rgba(16, 185, 129, 0.1), transparent)', border: '1px solid var(--accent)', borderRadius: 'var(--radius)', padding: '1.25rem', minHeight: '140px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--accent-bright)' }}>Total Stock Value</h4>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{stats.total_stock_value.toLocaleString()}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
