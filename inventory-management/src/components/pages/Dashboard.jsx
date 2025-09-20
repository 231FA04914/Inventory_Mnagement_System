import { useState } from "react";
import { useInventory } from "../../contexts/InventoryContext";
import { useNotification } from "../../contexts/NotificationContext";
import { useAuth } from "../../contexts/AuthContext";
import RoleGuard from "../RoleGuard";
import "../styles/global.css";

const Dashboard = () => {
  const { hasPermission, user, isAdmin } = useAuth();
  
  // Use inventory context with safe defaults
  const { 
    products = [], 
    settings = {}, 
    getLowStockProducts = () => [], 
    getCriticalStockProducts = () => [], 
    lowStockCount = 0, 
    criticalStockCount = 0,
    getExpiringProducts = () => [],
    getCriticalExpiryProducts = () => [],
    getExpiredProducts = () => [],
    expiringProductsCount = 0,
    criticalExpiryCount = 0,
    expiredProductsCount = 0
  } = useInventory() || {};
  
  const { addNotificationToHistory } = useNotification() || {};

  const [sales] = useState([
    { id: 1, product: "Laptop", quantity: 2, date: "2025-09-01" },
    { id: 2, product: "Keyboard", quantity: 5, date: "2025-09-01" },
    { id: 3, product: "Mouse", quantity: 1, date: "2025-08-31" },
  ]);

  // Dashboard stats
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + (parseInt(p.stock) || 0), 0);

  // Demo function to show notification
  const showLowStockAlert = () => {
    if (addNotificationToHistory) {
      const lowStockProducts = getLowStockProducts();
      addNotificationToHistory({
        type: 'lowStock',
        title: 'Low Stock Summary',
        message: `You have ${lowStockProducts.length} products with low stock. Check the Products page for details.`,
        channels: ["system"]
      });
    }
  };

  // Demo function to show expiry alert
  const showExpiryAlert = () => {
    if (addNotificationToHistory) {
      const expiringProducts = getExpiringProducts();
      const expiredProducts = getExpiredProducts();
      
      if (expiredProducts.length > 0) {
        addNotificationToHistory({
          type: 'expired',
          title: 'Expired Products Alert',
          message: `You have ${expiredProducts.length} expired products that need immediate attention!`,
          channels: ["system"]
        });
      } else if (expiringProducts.length > 0) {
        addNotificationToHistory({
          type: 'expiryWarning',
          title: 'Expiry Warning',
          message: `You have ${expiringProducts.length} products expiring soon. Check the Products page for details.`,
          channels: ["system"]
        });
      }
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Dashboard Overview</h1>
        <p>Welcome to your inventory management dashboard</p>
        {hasPermission("dashboard_limited") && !hasPermission("dashboard_full") && (
          <div className="access-level">
            Staff Access - Limited to Stock & Orders
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="content-grid">
        {/* Stock-related cards - visible to all users */}
        <div className="summary-card">
          <h2>Total Products</h2>
          <p>{totalProducts}</p>
        </div>
        <div className="summary-card">
          <h2>Total Stock</h2>
          <p>{totalStock.toLocaleString()}</p>
        </div>
        
        {/* Orders/Sales - visible to staff (limited) and admin (full) */}
        <div className="summary-card">
          <h2>Recent Orders</h2>
          <p>{sales.length} Transactions</p>
        </div>
        
        {/* Stock Alerts - visible to all users */}
        <div className={`summary-card ${lowStockCount > 0 ? 'alert-summary' : ''}`} onClick={showLowStockAlert}>
          <h2>🔔 Stock Alerts</h2>
          <p>{lowStockCount} Low Stock Items</p>
          {criticalStockCount > 0 && (
            <small style={{color: 'white', fontSize: '0.8rem'}}>
              {criticalStockCount} Critical
            </small>
          )}
        </div>
        
        {/* Expiry Alerts - visible to all users */}
        <div className={`summary-card ${(expiredProductsCount > 0 || criticalExpiryCount > 0) ? 'alert-summary' : (expiringProductsCount > 0 ? 'expiry-warning-card' : '')}`} onClick={showExpiryAlert}>
          <h2>⏰ Expiry Alerts</h2>
          <p>{expiringProductsCount} Expiring Soon</p>
          {expiredProductsCount > 0 && (
            <small style={{color: 'white', fontSize: '0.8rem'}}>
              💀 {expiredProductsCount} Expired
            </small>
          )}
          {criticalExpiryCount > 0 && (
            <small style={{color: 'white', fontSize: '0.8rem'}}>
              🚨 {criticalExpiryCount} Critical
            </small>
          )}
        </div>
      </div>

      {/* Welcome Message - Role-specific */}
      <RoleGuard permission="dashboard_full">
        <div className="info-card">
          <h2>🎉 Welcome to Your Inventory Management System!</h2>
          <p>Your system is now running with all features:</p>
          <ul>
            <li>✅ {totalProducts} Products loaded across 8 categories</li>
            <li>✅ Real-time stock monitoring</li>
            <li>✅ Notification system (check 🔔 Notifications page)</li>
            <li>✅ Billing & Invoice generation</li>
            <li>✅ User management and settings</li>
          </ul>
          <p><strong>Navigate using the sidebar to explore all features!</strong></p>
        </div>
      </RoleGuard>

      <RoleGuard permission="dashboard_limited">
        <div className="info-card">
          <h2>👋 Welcome {user?.name}!</h2>
          <p>Staff Dashboard - Your available features:</p>
          <ul>
            <li>📦 View {totalProducts} products and update stock levels</li>
            <li>🔔 Monitor low stock alerts ({lowStockCount} items need attention)</li>
            <li>⏰ Track expiry dates ({expiringProductsCount} items expiring soon)</li>
            <li>📋 Add incoming orders to the system</li>
            <li>📊 View basic inventory reports</li>
          </ul>
          <p><strong>Use the sidebar to navigate to Products, Orders, and Reports!</strong></p>
        </div>
      </RoleGuard>

      {/* Recent Sales Table */}
      <div className="info-card">
        <h2>📈 Recent Sales Activity</h2>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.product}</td>
                  <td>{sale.quantity}</td>
                  <td>{sale.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
