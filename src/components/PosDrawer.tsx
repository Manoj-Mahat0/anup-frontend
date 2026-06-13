import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PosDrawerProps {
  open: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: '🔧', label: 'Management', path: '/management', adminOnly: true },
  { icon: '✓', label: 'View sales history', path: '/management/stock' },
  { icon: '📑', label: 'View open sales', action: 'open-sales' },
  { icon: '↓', label: 'Cash In / Out', path: '/cash-in-out' },
  { icon: '💳', label: 'Credit payments', path: '/management/payment-types', adminOnly: true },
  { icon: '🚪', label: 'End of day', action: 'end-of-day' },
];

export default function PosDrawer({ open, onClose }: PosDrawerProps) {
  const navigate = useNavigate();
  const { fullName, role, isAdmin, logout } = useAuth();

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).replace(/\//g, '-');

  const handleNav = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleAction = (action: string) => {
    if (action === 'end-of-day') {
      alert('End of day report — coming soon.');
    }
    if (action === 'open-sales') {
      alert('No open sales saved yet.');
    }
    onClose();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  };

  const handleExit = () => {
    onClose();
    logout();
  };

  if (!open) return null;

  return (
    <>
      <div className="pos-drawer-overlay" onClick={onClose} />
      <aside className="pos-drawer">
        <div className="pos-drawer-header">
          <span>POS — {role === 'admin' ? 'Admin' : 'Employee'}</span>
          <button className="pos-drawer-close" onClick={onClose} aria-label="Close drawer">
            ›
          </button>
        </div>

        <nav className="pos-drawer-nav">
          {menuItems.map((item) => {
            if (item.adminOnly && !isAdmin) return null;
            return (
              <button
                key={item.label}
                className="pos-drawer-item"
                onClick={() =>
                  item.path ? handleNav(item.path) : handleAction(item.action!)
                }
              >
                <span className="pos-drawer-icon">{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pos-drawer-divider" />

        <div className="pos-drawer-section-label">User</div>
        <nav className="pos-drawer-nav">
          <button className="pos-drawer-item" onClick={() => { alert(`${fullName}\nRole: ${role}`); onClose(); }}>
            <span className="pos-drawer-icon">👤</span>
            User info
          </button>
          <button className="pos-drawer-item" onClick={handleExit}>
            <span className="pos-drawer-icon">⏻</span>
            Sign out
          </button>
        </nav>

        <div className="pos-drawer-divider" />

        <button className="pos-drawer-item" onClick={() => { alert('Thank you for your feedback!'); onClose(); }}>
          <span className="pos-drawer-icon">📢</span>
          Feedback
        </button>

        <div className="pos-drawer-footer">
          <div className="pos-drawer-date">{today}</div>
          <div className="pos-drawer-utilities">
            <button className="pos-drawer-util-btn" title="Settings" onClick={() => handleNav('/management/company')}>
              ⚙
            </button>
            <button className="pos-drawer-util-btn" title="Fullscreen" onClick={toggleFullscreen}>
              ⛶
            </button>
            <button className="pos-drawer-exit" onClick={handleExit}>
              Exit application
              <span>⏻</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
