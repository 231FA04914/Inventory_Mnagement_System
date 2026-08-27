import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const ROLE_PERMISSIONS = {
  Admin: [
    'dashboard_full',
    'products_full',
    'categories_full',
    'suppliers_full',
    'inventory_full',
    'orders_full',
    'reports_full',
    'settings_full',
    'users_full',
    'billing_full',
    'transactions_full',
    'export_import'
  ],
  Staff: [
    'dashboard_limited',        // Limited to stock & orders
    'products_view',           // View only products
    'products_update_stock',   // Can update stock levels
    'inventory_view',          // View low-stock items
    'orders_add_incoming',     // Add incoming orders only
    'reports_basic',           // Basic reports (low-stock alerts)
    'notifications_view'       // View notifications
  ]
};

const DEFAULT_ROLE = 'Staff';

const normalizeRole = (role) =>
  Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS, role) ? role : DEFAULT_ROLE;

// Permissions are always derived from the role, never read from stored state,
// so a tampered session cannot grant itself extra permissions.
const buildUser = ({ email, name, role }) => {
  const normalizedRole = normalizeRole(role);
  return {
    email,
    name,
    role: normalizedRole,
    permissions: [...ROLE_PERMISSIONS[normalizedRole]]
  };
};

const parseStoredUser = (raw) => {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.email !== 'string' || !parsed.email) return null;
    return buildUser({
      email: parsed.email,
      name: typeof parsed.name === 'string' ? parsed.name : parsed.email,
      role: parsed.role
    });
  } catch {
    return null;
  }
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user from localStorage on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('inventoryUser');
    if (!savedUser) return;

    const userData = parseStoredUser(savedUser);
    if (userData) {
      setUser(userData);
      setIsAuthenticated(true);
    } else {
      localStorage.removeItem('inventoryUser');
    }
  }, []);

  const login = async (email, password, role) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Basic validation
      if (!email || !password) {
        return { success: false, message: 'Email and password are required' };
      }

      if (!email.includes('@') || password.length < 6) {
        return { success: false, message: 'Invalid email format or password too short' };
      }

      // DEMO ONLY: credentials are not verified and the role is chosen by the
      // client, so these checks are a UX affordance and not a security control.
      // Real deployments must authenticate against a backend and enforce every
      // permission server-side.
      const userData = buildUser({
        email,
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        role
      });

      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('inventoryUser', JSON.stringify(userData));
      return { success: true, user: userData };
      
    } catch (error) {
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('inventoryUser');
  };

  const hasPermission = (permission) => {
    return user?.permissions?.includes(permission) || false;
  };

  const isAdmin = () => {
    return user?.role === 'Admin';
  };

  const isStaff = () => {
    return user?.role === 'Staff';
  };

  const value = {
    user,
    isAuthenticated,
    login,
    logout,
    hasPermission,
    isAdmin,
    isStaff
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
