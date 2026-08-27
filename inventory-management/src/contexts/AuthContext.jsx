import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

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
    let savedUser = null;
    try {
      savedUser = localStorage.getItem('inventoryUser');
    } catch (error) {
      console.error('Unable to read the stored session:', error);
      return;
    }

    if (!savedUser) {
      return;
    }

    try {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Stored session is corrupted and was discarded:', error);
      try {
        localStorage.removeItem('inventoryUser');
      } catch (removeError) {
        console.error('Unable to clear the corrupted session:', removeError);
      }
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

      // In a real application, this would be an API call to your backend
      // For now, we'll create a user based on the role selected
      const userData = {
        email: email,
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        role: role || 'Staff',
        permissions: role === 'Admin' ? [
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
        ] : [
          // Staff permissions - Medium Access Level
          'dashboard_limited',        // Limited to stock & orders
          'products_view',           // View only products
          'products_update_stock',   // Can update stock levels
          'inventory_view',          // View low-stock items
          'orders_add_incoming',     // Add incoming orders only
          'reports_basic',           // Basic reports (low-stock alerts)
          'notifications_view'       // View notifications
        ]
      };

      setUser(userData);
      setIsAuthenticated(true);

      // Persistence is best effort: a full or unavailable store must not fail the login
      try {
        localStorage.setItem('inventoryUser', JSON.stringify(userData));
      } catch (error) {
        console.error('Unable to persist the session, it will not survive a reload:', error);
      }

      return { success: true, user: userData };
      
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        message: `Login failed: ${error.message || 'unexpected error'}. Please try again.`
      };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('inventoryUser');
    } catch (error) {
      console.error('Unable to clear the stored session:', error);
    }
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
