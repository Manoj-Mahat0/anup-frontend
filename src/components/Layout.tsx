import { Outlet, useLocation } from 'react-router-dom';

export default function Layout() {
  const location = useLocation();
  const isPos = location.pathname === '/home';

  return (
    <main className={`main-content main-content-full ${isPos ? 'main-content-pos' : ''}`}>
      <Outlet />
    </main>
  );
}
