import { useEffect, useRef } from "react";
import { useNotification } from "../contexts/NotificationContext";
import {
  getDaysUntilExpiry,
  getExpiryStatus,
  getExpiryStatusClass,
  getExpiryThresholds
} from "../utils/inventoryStatus";
import { dayLabel } from "../utils/format";

export const useExpiryMonitor = (products, settings) => {
  const notificationContext = useNotification();
  const { addNotificationToHistory, sendExpiryNotification } = notificationContext || {};
  const alertedProducts = useRef(new Set());
  const notifiedProducts = useRef(new Set()); // Track products that have been notified via email/SMS
  
  useEffect(() => {
    if (!products || !Array.isArray(products) || !settings || !addNotificationToHistory) {
      return;
    }
    
    if (!settings.notifications?.expiryWarning) {
      return;
    }

    const { warningDays, criticalDays } = getExpiryThresholds(settings);

    products.forEach(async (product) => {
      if (!product.expiryDate) return;

      const daysUntilExpiry = getDaysUntilExpiry(product.expiryDate);

      // Expired products
      if (daysUntilExpiry < 0 && !alertedProducts.current.has(`expired-${product.id}`)) {
        addNotificationToHistory({
          type: 'expired',
          title: 'Expired Products Found',
          message: `${product.name} expired ${Math.abs(daysUntilExpiry)} days ago and should be removed from inventory`,
          channels: ["system"]
        });
        alertedProducts.current.add(`expired-${product.id}`);
        
        // Send notification for expired products
        if (!notifiedProducts.current.has(`expired-${product.id}`)) {
          try {
            await sendExpiryNotification(product, daysUntilExpiry, settings);
            notifiedProducts.current.add(`expired-${product.id}`);
          } catch (error) {
            console.error('Failed to send expiry notification:', error);
          }
        }
      }
      // Critical expiry (within critical days)
      else if (daysUntilExpiry >= 0 && daysUntilExpiry <= criticalDays && !alertedProducts.current.has(`critical-expiry-${product.id}`)) {
        addNotificationToHistory({
          type: 'expiryWarning',
          title: 'Critical Expiry Alert',
          message: `${product.name} expires in ${dayLabel(daysUntilExpiry)}! Immediate attention required`,
          channels: ["system"]
        });
        alertedProducts.current.add(`critical-expiry-${product.id}`);
        alertedProducts.current.delete(`expiry-warning-${product.id}`); // Remove warning alert if critical
        
        // Send notification for critical expiry
        if (!notifiedProducts.current.has(`critical-expiry-${product.id}`)) {
          try {
            await sendExpiryNotification(product, daysUntilExpiry, settings);
            notifiedProducts.current.add(`critical-expiry-${product.id}`);
            notifiedProducts.current.delete(`expiry-warning-${product.id}`);
          } catch (error) {
            console.error('Failed to send expiry notification:', error);
          }
        }
      }
      // Warning expiry (within warning days but not critical)
      else if (daysUntilExpiry > criticalDays && daysUntilExpiry <= warningDays && !alertedProducts.current.has(`expiry-warning-${product.id}`)) {
        addNotificationToHistory({
          type: 'expiryWarning',
          title: 'Products Expiring Soon',
          message: `${product.name} expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}. Consider using or restocking soon`,
          channels: ["system"]
        });
        alertedProducts.current.add(`expiry-warning-${product.id}`);
        
        // Send notification for expiry warning
        if (!notifiedProducts.current.has(`expiry-warning-${product.id}`)) {
          try {
            await sendExpiryNotification(product, daysUntilExpiry, settings);
            notifiedProducts.current.add(`expiry-warning-${product.id}`);
          } catch (error) {
            console.error('Failed to send expiry notification:', error);
          }
        }
      }
      // Product expiry extended or no longer in warning range
      else if (daysUntilExpiry > warningDays) {
        alertedProducts.current.delete(`expiry-warning-${product.id}`);
        alertedProducts.current.delete(`critical-expiry-${product.id}`);
        alertedProducts.current.delete(`expired-${product.id}`);
        notifiedProducts.current.delete(`expiry-warning-${product.id}`);
        notifiedProducts.current.delete(`critical-expiry-${product.id}`);
        notifiedProducts.current.delete(`expired-${product.id}`);
      }
    });

    // Clean up alerts for products that no longer exist
    const currentProductIds = new Set(products.map(p => p.id));
    alertedProducts.current.forEach(alertKey => {
      const productId = alertKey.split('-').pop();
      if (![...currentProductIds].some(id => String(id) === productId)) {
        alertedProducts.current.delete(alertKey);
      }
    });

  }, [products, settings, addNotificationToHistory, sendExpiryNotification]);

  // Function to get expiry status for a product
  return {
    getExpiryStatus: product => getExpiryStatus(product, settings),
    getExpiryStatusClass: product => getExpiryStatusClass(getExpiryStatus(product, settings).status)
  };
};
