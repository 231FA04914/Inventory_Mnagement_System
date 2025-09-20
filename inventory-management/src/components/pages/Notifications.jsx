import { useState } from "react";
import { useNotification } from "../../contexts/NotificationContext";
// import { useAlert } from "../../contexts/AlertContext"; // Disabled - using notifications instead
import "../styles/global.css";

const Notifications = () => {
  const { 
    notificationHistory, 
    clearNotificationHistory, 
    markNotificationAsRead, 
    markAllNotificationsAsRead,
    deleteNotification,
    getNotificationStats
  } = useNotification();

  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Get notification statistics
  const stats = getNotificationStats();

  // Filter notifications
  const filteredNotifications = notificationHistory.filter(notification => {
    const matchesType = filterType === "all" || notification.type === filterType;
    const matchesStatus = filterStatus === "all" || 
      (filterStatus === "read" && notification.isRead) ||
      (filterStatus === "unread" && !notification.isRead);
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesType && matchesStatus && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNotifications = filteredNotifications.slice(startIndex, startIndex + itemsPerPage);

  // Handle mark as read
  const handleMarkAsRead = (notificationId) => {
    markNotificationAsRead(notificationId);
    // No need for additional notification - action is self-evident in UI
  };

  // Handle mark all as read
  const handleMarkAllAsRead = () => {
    markAllNotificationsAsRead();
    // No need for additional notification - action is self-evident in UI
  };

  // Handle delete notification
  const handleDeleteNotification = (notificationId, title) => {
    if (window.confirm(`Are you sure you want to delete the notification "${title}"?`)) {
      deleteNotification(notificationId);
      // No need for additional notification - action is self-evident in UI
    }
  };

  // Handle clear all notifications
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all notification history? This action cannot be undone.')) {
      clearNotificationHistory();
      // No need for additional notification - action is self-evident in UI
    }
  };

  // Get notification type icon
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'lowStock': return '📦';
      case 'expiryWarning': return '⏰';
      case 'criticalStock': return '🚨';
      case 'expired': return '💀';
      case 'newOrder': return '🛒';
      case 'systemUpdate': return '🔄';
      case 'userAction': return '👤';
      case 'billing': return '💰';
      default: return '📢';
    }
  };

  // Get notification type color
  const getNotificationTypeClass = (type) => {
    switch (type) {
      case 'lowStock': return 'notification-warning';
      case 'expiryWarning': return 'notification-warning';
      case 'criticalStock': return 'notification-danger';
      case 'expired': return 'notification-danger';
      case 'newOrder': return 'notification-success';
      case 'systemUpdate': return 'notification-info';
      case 'userAction': return 'notification-info';
      case 'billing': return 'notification-primary';
      default: return 'notification-default';
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔔 Notifications</h1>
        <p>View and manage all your system notifications</p>
      </div>

      {/* Statistics Cards */}
      <div className="content-grid">
        <div className="summary-card">
          <h3>Total Notifications</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="summary-card">
          <h3>Unread Notifications</h3>
          <p className="stat-number text-warning">{stats.unread}</p>
        </div>
        <div className="summary-card">
          <h3>Read Notifications</h3>
          <p className="stat-number text-success">{stats.read}</p>
        </div>
        <div className="summary-card">
          <h3>Today's Notifications</h3>
          <p className="stat-number text-info">{stats.today}</p>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="info-card">
        <div className="notification-controls">
          <div className="filter-section">
            <div className="filter-group">
              <label>Search Notifications:</label>
              <input
                type="text"
                placeholder="Search by title or message..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="search-input"
              />
            </div>
            
            <div className="filter-group">
              <label>Filter by Type:</label>
              <select
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value);
                  setCurrentPage(1);
                }}
                className="filter-select"
              >
                <option value="all">All Types</option>
                <option value="lowStock">Low Stock</option>
                <option value="expiryWarning">Expiry Warning</option>
                <option value="criticalStock">Critical Stock</option>
                <option value="expired">Expired Items</option>
                <option value="newOrder">New Orders</option>
                <option value="billing">Billing</option>
                <option value="systemUpdate">System Updates</option>
                <option value="userAction">User Actions</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Filter by Status:</label>
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
            </div>
          </div>

          <div className="action-section">
            <button
              onClick={handleMarkAllAsRead}
              className="btn-action btn-primary"
              disabled={stats.unread === 0}
            >
              📖 Mark All Read
            </button>
            <button
              onClick={handleClearAll}
              className="btn-action btn-danger"
              disabled={stats.total === 0}
            >
              🗑️ Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="notifications-section">
        {paginatedNotifications.length > 0 ? (
          <div className="notifications-list">
            {paginatedNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${getNotificationTypeClass(notification.type)} ${
                  !notification.isRead ? 'notification-unread' : 'notification-read'
                }`}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div className="notification-content">
                  <div className="notification-header">
                    <h4 className="notification-title">
                      {notification.title}
                      {!notification.isRead && <span className="unread-badge">New</span>}
                    </h4>
                    <span className="notification-time">
                      {formatDate(notification.timestamp)}
                    </span>
                  </div>
                  
                  <p className="notification-message">
                    {notification.message}
                  </p>
                  
                  <div className="notification-meta">
                    <span className="notification-type-badge">
                      {notification.type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </span>
                    <span className="notification-channel">
                      {notification.channels?.join(', ') || 'System'}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!notification.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="btn-notification btn-mark-read"
                      title="Mark as Read"
                    >
                      ✓
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(notification.id, notification.title)}
                    className="btn-notification btn-delete"
                    title="Delete Notification"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-notifications">
            <div className="no-data-icon">🔔</div>
            <h3>No Notifications Found</h3>
            <p>
              {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'No notifications match your current filters.'
                : 'You have no notifications at the moment.'}
            </p>
            {(searchTerm || filterType !== 'all' || filterStatus !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterType('all');
                  setFilterStatus('all');
                  setCurrentPage(1);
                }}
                className="btn-clear-filters"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              ◀ Previous
            </button>
            
            <div className="pagination-info">
              <span>Page {currentPage} of {totalPages}</span>
              <span className="results-count">
                ({filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''})
              </span>
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              Next ▶
            </button>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {stats.total > 0 && (
        <div className="quick-actions">
          <div className="info-card">
            <h3>Quick Actions</h3>
            <div className="action-grid">
              <button 
                onClick={() => {
                  setFilterStatus('unread');
                  setCurrentPage(1);
                }}
                className="quick-action-btn"
                disabled={stats.unread === 0}
              >
                📬 View Unread ({stats.unread})
              </button>
              <button 
                onClick={() => {
                  setFilterType('criticalStock');
                  setCurrentPage(1);
                }}
                className="quick-action-btn"
              >
                🚨 Critical Alerts
              </button>
              <button 
                onClick={() => {
                  setFilterType('expiryWarning');
                  setCurrentPage(1);
                }}
                className="quick-action-btn"
              >
                ⏰ Expiry Warnings
              </button>
              <button 
                onClick={() => {
                  const today = new Date().toISOString().split('T')[0];
                  setSearchTerm(today);
                  setCurrentPage(1);
                }}
                className="quick-action-btn"
              >
                📅 Today's Notifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
