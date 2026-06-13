import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Package, ClipboardList, BarChart3, Users, 
  CreditCard, Percent, Building2, ChevronLeft, ChevronRight, 
  ArrowLeft, X, Package2
} from 'lucide-react';
import '../styles/management.css';

const navItems = [
  { path: '/management/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/management/products', label: 'Products', icon: Package },
  { path: '/management/stock', label: 'Stock', icon: ClipboardList },
  { path: '/management/reporting', label: 'Reporting', icon: BarChart3 },
  { path: '/management/customers', label: 'Customers', icon: Users },
  { path: '/management/payment-types', label: 'Payment types', icon: CreditCard },
  { path: '/management/tax-rates', label: 'Tax rates', icon: Percent },
  { path: '/management/company', label: 'My company', icon: Building2 },
];

const sectionTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  products: 'Products',
  stock: 'Stock',
  reporting: 'Reporting',
  customers: 'Customers',
  'payment-types': 'Payment types',
  'tax-rates': 'Tax rates',
  company: 'My company',
  'cash-in-out': 'Cash In / Out',
};

export default function ManagementLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const section = location.pathname.split('/').pop() || 'dashboard';
  const sectionTitle = sectionTitles[section] || 'Dashboard';

  return (
    <div className={`mgmt-layout ${collapsed ? 'mgmt-collapsed' : ''}`}>
      <aside className="mgmt-sidebar">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Package2 size={28} color="var(--accent-bright)" />
          {!collapsed && <span style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-primary)' }}>GreenStock</span>}
        </div>
        <nav className="mgmt-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `mgmt-nav-item ${isActive ? 'active' : ''}`}
                title={item.label}
              >
                <div className="mgmt-nav-icon"><Icon size={20} /></div>
                {!collapsed && <span className="mgmt-nav-label">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
        <button
          className="mgmt-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </aside>

      <div className="mgmt-main">
        <header className="mgmt-header">
          <div className="mgmt-header-left">
            <button className="mgmt-back-btn" onClick={() => navigate('/home')} title="Back to POS">
              <ArrowLeft size={18} />
            </button>
            <span className="mgmt-breadcrumb">
              Management <span className="mgmt-dot">•</span> {sectionTitle}
            </span>
          </div>
          <button className="mgmt-close-btn" onClick={() => navigate('/home')} title="Close">
            <X size={18} />
          </button>
        </header>

        <div className="mgmt-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
