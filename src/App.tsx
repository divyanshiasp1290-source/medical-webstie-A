import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './admin/AdminLayout';
import { AdminMedicinesPage } from './admin/pages/AdminMedicinesPage';
import { DashboardPage } from './admin/pages/DashboardPage';
import { PharmacistPage } from './admin/pages/PharmacistPage';
import { PharmacyProfilePage } from './admin/pages/PharmacyProfilePage';
import { StockHistoryPage } from './admin/pages/StockHistoryPage';
import { StockManagementPage } from './admin/pages/StockManagementPage';
import { Layout } from './components/Layout';
import { AdminStoreProvider } from './context/AdminStoreContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LicencePage } from './pages/LicencePage';
import { MedicinesPage } from './pages/MedicinesPage';

export default function App() {
  return (
    <AdminStoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Separate Admin Panel routes — not linked in public navigation */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="pharmacy" element={<PharmacyProfilePage />} />
            <Route path="pharmacist" element={<PharmacistPage />} />
            <Route path="medicines" element={<AdminMedicinesPage />} />
            <Route path="stock" element={<StockManagementPage />} />
            <Route path="stock-history" element={<StockHistoryPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

          {/* Existing public website routes */}
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/medicines" element={<MedicinesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/licence" element={<LicencePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminStoreProvider>
  );
}
