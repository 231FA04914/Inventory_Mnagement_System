import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext.jsx";
import { AlertProvider } from "./contexts/AlertContext.jsx";
import { InventoryProvider } from "./contexts/InventoryContext.jsx";
import { NotificationProvider } from "./contexts/NotificationContext.jsx";
import { BillingProvider } from "./contexts/BillingContext.jsx";
import Layout from "./components/Layout.jsx";
import Alert from "./components/Alert.jsx";
import RoleGuard from "./components/RoleGuard.jsx";
import LandingPage from "./components/pages/LandingPage.jsx";
import Signup from "./components/pages/Signup.jsx";
import Login from "./components/pages/Login.jsx";
import Dashboard from "./components/pages/Dashboard.jsx";
import Products from "./components/pages/Products.jsx";
import Suppliers from "./components/pages/Suppliers.jsx";
import Orders from "./components/pages/Orders.jsx";
import Reports from "./components/pages/Reports.jsx";
import Transactions from "./components/pages/Transactions.jsx";
import UserManagement from "./components/pages/UserManagement.jsx";
import Settings from "./components/pages/Settings.jsx";
import Billing from "./components/pages/Billing.jsx";
import InvoiceHistory from "./components/pages/InvoiceHistory.jsx";
import Notifications from "./components/pages/Notifications.jsx";
import About from "./components/pages/About.jsx";
import Contact from "./components/pages/Contact.jsx";

function App() {
  const { user, hasPermission } = useAuth();

  // Protected route wrapper
  const ProtectedRoute = ({ children, permission }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    
    if (permission) {
      // Handle array of permissions (user needs at least one)
      if (Array.isArray(permission)) {
        const hasAnyPermission = permission.some(perm => hasPermission(perm));
        if (!hasAnyPermission) {
          return <Navigate to="/dashboard" replace />;
        }
      } else {
        // Handle single permission
        if (!hasPermission(permission)) {
          return <Navigate to="/dashboard" replace />;
        }
      }
    }
    
    return <Layout>{children}</Layout>;
  };

  return (
    <AlertProvider>
      <InventoryProvider>
        <NotificationProvider>
          <BillingProvider>
          <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      {/* Protected routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/products" element={
        <ProtectedRoute permission={["products_full", "products_view"]}>
          <Products />
        </ProtectedRoute>
      } />
      <Route path="/suppliers" element={
        <ProtectedRoute permission="suppliers_full">
          <Suppliers />
        </ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute permission={["orders_full", "orders_add_incoming"]}>
          <Orders />
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute permission={["reports_full", "reports_basic"]}>
          <Reports />
        </ProtectedRoute>
      } />
      <Route path="/transactions" element={
        <ProtectedRoute permission="transactions_full">
          <Transactions />
        </ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute permission="users_full">
          <UserManagement />
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute permission="settings_full">
          <Settings />
        </ProtectedRoute>
      } />
      <Route path="/billing" element={
        <ProtectedRoute permission="billing_full">
          <Billing />
        </ProtectedRoute>
      } />
      <Route path="/invoice-history" element={
        <ProtectedRoute permission="billing_full">
          <InvoiceHistory />
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute>
          <Notifications />
        </ProtectedRoute>
      } />

      {/* Redirect unknown paths */}
      <Route path="*" element={<Navigate to="/" />} />
          </Routes>
          <Alert />
          </BillingProvider>
        </NotificationProvider>
      </InventoryProvider>
    </AlertProvider>
  );
}

export default App;
