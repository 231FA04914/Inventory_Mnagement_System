import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useInventory } from "../../contexts/InventoryContext";
import RoleGuard from "../RoleGuard";
import "../styles/global.css";

const Reports = () => {
  const { hasPermission, user } = useAuth();
  const { 
    products = [], 
    getLowStockProducts = () => [], 
    getCriticalStockProducts = () => [],
    getExpiringProducts = () => [],
    getExpiredProducts = () => []
  } = useInventory() || {};

  // Basic reports for staff
  const basicReports = [
    { 
      id: 1, 
      title: "🔔 Low Stock Alert", 
      detail: `${getLowStockProducts().length} products are below stock threshold`,
      type: "warning"
    },
    { 
      id: 2, 
      title: "🚨 Critical Stock", 
      detail: `${getCriticalStockProducts().length} products need immediate restocking`,
      type: "critical"
    },
    { 
      id: 3, 
      title: "⏰ Expiry Alerts", 
      detail: `${getExpiringProducts().length} products expiring soon`,
      type: "info"
    },
    { 
      id: 4, 
      title: "💀 Expired Products", 
      detail: `${getExpiredProducts().length} products have expired`,
      type: "danger"
    }
  ];

  // Full reports for admin
  const fullReports = [
    ...basicReports,
    { 
      id: 5, 
      title: "📈 Monthly Sales", 
      detail: "Total Sales: ₹1,20,000",
      type: "success"
    },
    { 
      id: 6, 
      title: "🏢 Top Supplier", 
      detail: "ABC Traders - 50% of supplies",
      type: "info"
    },
    { 
      id: 7, 
      title: "📊 Inventory Value", 
      detail: "Total inventory worth: ₹5,50,000",
      type: "info"
    },
    { 
      id: 8, 
      title: "📦 Product Categories", 
      detail: "8 categories with balanced distribution",
      type: "success"
    }
  ];

  const reportsToShow = hasPermission("reports_full") ? fullReports : basicReports;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Reports & Insights</h1>
        <p>View comprehensive reports and analytics for your inventory</p>
        {hasPermission("reports_basic") && !hasPermission("reports_full") && (
          <div className="access-level">
            Staff Access - Basic Reports Only (Stock & Expiry Alerts)
          </div>
        )}
      </div>
      
      <div className="content-grid">
        {reportsToShow.map((r) => (
          <div key={r.id} className={`info-card report-card ${r.type}`}>
            <h2>{r.title}</h2>
            <p>{r.detail}</p>
            {hasPermission("reports_basic") && !hasPermission("reports_full") && r.id <= 4 && (
              <small className="report-note">
                Real-time data from inventory monitoring
              </small>
            )}
          </div>
        ))}
      </div>

      {/* Additional info for staff */}
      <RoleGuard permission="reports_basic" fallback={null}>
        <RoleGuard permission="reports_full" fallback={
          <div className="info-card">
            <h2>ℹ️ Staff Report Access</h2>
            <p>As a staff member, you have access to essential inventory monitoring reports:</p>
            <ul>
              <li>📊 Real-time stock level alerts</li>
              <li>⏰ Product expiry monitoring</li>
              <li>🔔 Critical inventory notifications</li>
            </ul>
            <p><em>Contact your administrator for access to sales and financial reports.</em></p>
          </div>
        }>
          <div className="info-card">
            <h2>📈 Full Report Suite</h2>
            <p>Administrator access includes all inventory, sales, and financial reports.</p>
          </div>
        </RoleGuard>
      </RoleGuard>
    </div>
  );
};

export default Reports;
