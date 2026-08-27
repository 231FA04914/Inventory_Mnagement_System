const notificationIcons = {
  lowStock: '📦',
  expiryWarning: '⏰',
  criticalStock: '🚨',
  expired: '💀',
  newOrder: '🛒',
  systemUpdate: '🔄',
  userAction: '👤',
  billing: '💰'
};

const notificationTypeClasses = {
  lowStock: 'notification-warning',
  expiryWarning: 'notification-warning',
  criticalStock: 'notification-danger',
  expired: 'notification-danger',
  newOrder: 'notification-success',
  systemUpdate: 'notification-info',
  userAction: 'notification-info',
  billing: 'notification-primary'
};

const deliveryStatusIcons = {
  sent: '✅',
  failed: '❌',
  pending: '⏳'
};

const deliveryChannelIcons = {
  email: '📧',
  sms: '📱',
  push: '🔔'
};

const invoiceStatusColors = {
  paid: '#28a745',
  pending: '#ffc107',
  overdue: '#dc3545'
};

const invoiceStatusClasses = {
  paid: 'status-badge status-paid',
  pending: 'status-badge status-pending',
  overdue: 'status-badge status-overdue'
};

export const getNotificationIcon = type => notificationIcons[type] || '📢';
export const getNotificationTypeClass = type =>
  notificationTypeClasses[type] || 'notification-default';
export const getDeliveryStatusIcon = status =>
  deliveryStatusIcons[status.toLowerCase()] || '📧';
export const getDeliveryChannelIcon = type =>
  deliveryChannelIcons[type.toLowerCase()] || '📬';
export const getInvoiceStatusColor = status =>
  invoiceStatusColors[status] || '#6c757d';
export const getInvoiceStatusClass = status =>
  invoiceStatusClasses[status] || 'status-badge';
