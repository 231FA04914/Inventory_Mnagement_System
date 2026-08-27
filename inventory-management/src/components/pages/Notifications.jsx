import { useState } from "react";
import { useNotification } from "../../contexts/NotificationContext";
import { usePaginatedList } from "../../hooks/usePaginatedList";
import Pagination from "../Pagination";
import { formatRelativeDate, todayInputValue } from "../../utils/format";
import {
  getNotificationIcon,
  getNotificationTypeClass
} from "../../utils/statusMeta";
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

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    pageItems: paginatedNotifications
  } = usePaginatedList(filteredNotifications, itemsPerPage);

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
                      {formatRelativeDate(notification.timestamp)}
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
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          startIndex={startIndex}
          pageSize={itemsPerPage}
          totalItems={filteredNotifications.length}
          itemLabel="notification"
        />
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
                  const today = todayInputValue();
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
