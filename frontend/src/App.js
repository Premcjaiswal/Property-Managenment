import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Layout from './components/layout/Layout';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import OwnerDashboard from './screens/owner/OwnerDashboard';
import TenantDashboard from './screens/tenant/TenantDashboard';
import TenantRentScreen from './screens/tenant/TenantRentScreen';
import TenantMaintenanceListScreen from './screens/tenant/TenantMaintenanceListScreen';
import TenantMaintenanceCreateScreen from './screens/tenant/TenantMaintenanceCreateScreen';
import PropertyListScreen from './screens/owner/PropertyListScreen';
import PropertyCreateScreen from './screens/owner/PropertyCreateScreen';
import PropertyEditScreen from './screens/owner/PropertyEditScreen';
import PropertyDetailsScreen from './screens/owner/PropertyDetailsScreen';
import TenantListScreen from './screens/owner/TenantListScreen';
import TenantDetailsScreen from './screens/owner/TenantDetailsScreen';
import MaintenanceListScreen from './screens/owner/MaintenanceListScreen';
import RentInvoiceListScreen from './screens/owner/RentInvoiceListScreen';
import RentInvoiceDetailsScreen from './screens/owner/RentInvoiceDetailsScreen';
import TenantCreateScreen from './screens/owner/TenantCreateScreen';
import MaintenanceDetailsScreen from './screens/MaintenanceDetailsScreen';
import './index.css';

function App() {
  const location = useLocation();

  const MotionWrapper = ({ children }) => (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
      {children}
    </motion.div>
  );

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<MotionWrapper><HomeScreen /></MotionWrapper>} />
          <Route path="/login" element={<MotionWrapper><LoginScreen /></MotionWrapper>} />
          <Route path="/register" element={<MotionWrapper><RegisterScreen /></MotionWrapper>} />
          <Route path="/profile" element={<MotionWrapper><ProfileScreen /></MotionWrapper>} />
          {/* Owner Routes */}
          <Route path="/owner/dashboard" element={<MotionWrapper><OwnerDashboard /></MotionWrapper>} />
          <Route path="/owner/properties" element={<MotionWrapper><PropertyListScreen /></MotionWrapper>} />
          <Route path="/owner/properties/create" element={<MotionWrapper><PropertyCreateScreen /></MotionWrapper>} />
          <Route path="/owner/properties/:id" element={<MotionWrapper><PropertyDetailsScreen /></MotionWrapper>} />
          <Route path="/owner/properties/:id/edit" element={<MotionWrapper><PropertyEditScreen /></MotionWrapper>} />
          <Route path="/owner/tenants" element={<MotionWrapper><TenantListScreen /></MotionWrapper>} />
          <Route path="/owner/tenants/create" element={<MotionWrapper><TenantCreateScreen /></MotionWrapper>} />
          <Route path="/owner/tenants/:id" element={<MotionWrapper><TenantDetailsScreen /></MotionWrapper>} />
          <Route path="/owner/maintenance" element={<MotionWrapper><MaintenanceListScreen /></MotionWrapper>} />
          <Route path="/owner/maintenance/:id" element={<MotionWrapper><MaintenanceDetailsScreen /></MotionWrapper>} />
          <Route path="/owner/rent" element={<MotionWrapper><RentInvoiceListScreen /></MotionWrapper>} />
          <Route path="/owner/rent/:id" element={<MotionWrapper><RentInvoiceDetailsScreen /></MotionWrapper>} />
          {/* Tenant Routes */}
          <Route path="/tenant/dashboard" element={<MotionWrapper><TenantDashboard /></MotionWrapper>} />
          <Route path="/tenant/rent" element={<MotionWrapper><TenantRentScreen /></MotionWrapper>} />
          <Route path="/maintenance" element={<MotionWrapper><TenantMaintenanceListScreen /></MotionWrapper>} />
          <Route path="/maintenance/create" element={<MotionWrapper><TenantMaintenanceCreateScreen /></MotionWrapper>} />
          <Route path="/maintenance/:id" element={<MotionWrapper><MaintenanceDetailsScreen /></MotionWrapper>} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

const AppWithRouter = () => (
  <Router>
    <App />
  </Router>
);

export default AppWithRouter;
