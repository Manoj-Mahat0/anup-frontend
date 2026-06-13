import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package2 } from 'lucide-react';

export default function SplashPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(isAuthenticated ? '/home' : '/login');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate, isAuthenticated]);

  return (
    <div className="splash-screen">
      <div className="splash-logo">
        <Package2 size={48} color="white" />
      </div>
      <h1 className="splash-title">GreenStock</h1>
      <p className="splash-subtitle">Premium Inventory Management</p>
      <div className="loading-bar" />
    </div>
  );
}
