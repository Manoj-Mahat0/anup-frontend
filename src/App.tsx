import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import ManagementLayout from './components/ManagementLayout';
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ManagementDashboard from './pages/ManagementDashboard';
import MasterDataPage from './pages/MasterDataPage';
import ManagementProductsPage from './pages/ManagementProductsPage';
import ManagementStockPage from './pages/ManagementStockPage';
import ManagementReportingPage from './pages/ManagementReportingPage';
import ManagementCustomersPage from './pages/ManagementCustomersPage';
import ManagementPaymentTypesPage from './pages/ManagementPaymentTypesPage';
import ManagementCompanyPage from './pages/ManagementCompanyPage';
import CashInOutPage from './pages/CashInOutPage';
import BillFormatPage from './pages/BillFormatPage';
import DiscountTaxPage from './pages/DiscountTaxPage';
import './styles/theme.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/home" element={<HomePage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <ManagementLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/management" element={<Navigate to="/management/dashboard" replace />} />
            <Route path="/management/dashboard" element={<ManagementDashboard />} />
            <Route path="/management/products" element={<ManagementProductsPage />} />
            <Route path="/management/master-data" element={<MasterDataPage />} />
            <Route path="/management/bill-format" element={<BillFormatPage />} />
            <Route path="/management/stock" element={<ManagementStockPage />} />
            <Route path="/management/reporting" element={<ManagementReportingPage />} />
            <Route path="/management/customers" element={<ManagementCustomersPage />} />
            <Route path="/management/promotions" element={<Navigate to="/management/tax-rates" replace />} />
            <Route path="/management/payment-types" element={<ManagementPaymentTypesPage />} />
            <Route path="/management/tax-rates" element={<DiscountTaxPage />} />
            <Route path="/management/company" element={<ManagementCompanyPage />} />
            <Route path="/management/cash-in-out" element={<CashInOutPage />} />
          </Route>

          <Route path="/cash-in-out" element={<ProtectedRoute><CashInOutPage /></ProtectedRoute>} />

          <Route path="/products" element={<Navigate to="/management/products" replace />} />
          <Route path="/stock" element={<Navigate to="/management/stock" replace />} />
          <Route path="/master-data" element={<Navigate to="/management/master-data" replace />} />
          <Route path="/bill-format" element={<Navigate to="/management/bill-format" replace />} />
          <Route path="/payment-modes" element={<Navigate to="/management/payment-types" replace />} />
          <Route path="/company" element={<Navigate to="/management/company" replace />} />
          <Route path="/discount-tax" element={<Navigate to="/management/tax-rates" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
