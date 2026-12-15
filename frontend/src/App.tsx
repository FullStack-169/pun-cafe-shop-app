import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';

const MenuOrderPage = lazy(() => import('./pages/MenuOrderPage'));
const OrderHistoryPage = lazy(() => import('./pages/OrderHistoryPage'));
const MenuAdminPage = lazy(() => import('./pages/MenuAdminPage'));

export default function App() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="container main-content">
        <Suspense fallback={<p role="status">กำลังโหลดหน้า...</p>}>
          <Routes>
            <Route path="/" element={<MenuOrderPage />} />
            <Route path="/orderlist" element={<OrderHistoryPage />} />
            <Route path="/products" element={<MenuAdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="site-footer">
        <div className="container">Lanna Brew Coffee App — DTI201 Full-Stack Project</div>
      </footer>
    </>
  );
}
