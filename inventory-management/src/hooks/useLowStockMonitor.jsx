import { useEffect, useRef } from "react";
import { useNotification } from "../contexts/NotificationContext";

export const useLowStockMonitor = (products, settings) => {
  const notificationContext = useNotification();
  const { addNotificationToHistory, sendLowStockNotification } = notificationContext || {};
  const alertedProducts = useRef(new Set());
  const notifiedProducts = useRef(new Set()); // Track products that have been notified via email/SMS
  
  useEffect(() => {
    if (!products || !Array.isArray(products) || !settings || !addNotificationToHistory) {
      return;
    }
    
    if (!settings.notifications?.lowStock) {
      return;
    }

    const threshold = settings.lowStockThreshold || 10;
    const criticalThreshold = Math.floor(threshold / 2); // Half of threshold is critical

    const reportDeliveryError = (product, error) => {
      console.error(`Failed to send stock notification for ${product.name}:`, error);
      addNotificationToHistory({
        type: 'systemUpdate',
        title: 'Stock Alert Delivery Failed',
        message: `Could not send the stock alert for ${product.name}: ${error.message || 'unknown error'}`,
        channels: ["system"]
      });
    };

    // Report channels the notification service rejected without throwing
    const reportFailedChannels = (product, results) => {
      const failures = (results || []).filter(result => !result.success);
      if (failures.length === 0) {
        return true;
      }

      const details = failures
        .map(failure => `${failure.type}: ${failure.error || 'unknown error'}`)
        .join(', ');
      console.error(`Stock notification for ${product.name} failed on some channels: ${details}`);
      addNotificationToHistory({
        type: 'systemUpdate',
        title: 'Stock Alert Delivery Failed',
        message: `Could not deliver the stock alert for ${product.name} (${details})`,
        channels: ["system"]
      });
      return false;
    };

    const monitorProducts = async () => {
      for (const product of products) {
        const stock = parseInt(product.stock) || 0;

        // Critical stock (out of stock or very low)
        if (stock <= criticalThreshold && !alertedProducts.current.has(`critical-${product.id}`)) {
          // Add to notifications instead of showing popup alert
          addNotificationToHistory({
            type: 'criticalStock',
            title: 'Critical Stock Alert',
            message: `${product.name} is critically low! Only ${stock} ${product.unit} remaining (threshold: ${threshold})`,
            channels: ["system"]
          });
          alertedProducts.current.add(`critical-${product.id}`);
          alertedProducts.current.delete(`low-${product.id}`); // Remove low stock alert if critical

          // Send email/SMS notification (only once per product until restocked)
          if (!notifiedProducts.current.has(`critical-${product.id}`)) {
            try {
              const results = await sendLowStockNotification(product, threshold, settings);
              if (reportFailedChannels(product, results)) {
                notifiedProducts.current.add(`critical-${product.id}`);
                notifiedProducts.current.delete(`low-${product.id}`);
              }
            } catch (error) {
              reportDeliveryError(product, error);
            }
          }
        }
        // Low stock warning
        else if (stock <= threshold && stock > criticalThreshold && !alertedProducts.current.has(`low-${product.id}`)) {
          // Add to notifications instead of showing popup alert
          addNotificationToHistory({
            type: 'lowStock',
            title: 'Low Stock Alert',
            message: `${product.name} is running low! Only ${stock} ${product.unit} remaining (threshold: ${threshold})`,
            channels: ["system"]
          });
          alertedProducts.current.add(`low-${product.id}`);

          // Send email/SMS notification (only once per product until restocked)
          if (!notifiedProducts.current.has(`low-${product.id}`)) {
            try {
              const results = await sendLowStockNotification(product, threshold, settings);
              if (reportFailedChannels(product, results)) {
                notifiedProducts.current.add(`low-${product.id}`);
              }
            } catch (error) {
              reportDeliveryError(product, error);
            }
          }
        }
        // Stock replenished - remove from alerted and notified lists
        else if (stock > threshold) {
          alertedProducts.current.delete(`low-${product.id}`);
          alertedProducts.current.delete(`critical-${product.id}`);
          notifiedProducts.current.delete(`low-${product.id}`);
          notifiedProducts.current.delete(`critical-${product.id}`);
        }
      }

      // Clean up alerts for products that no longer exist
      const currentProductIds = new Set(products.map(p => p.id));
      alertedProducts.current.forEach(alertKey => {
        const productId = parseInt(alertKey.split('-')[1]);
        if (!currentProductIds.has(productId)) {
          alertedProducts.current.delete(alertKey);
        }
      });
    };

    monitorProducts().catch(error => {
      console.error('Low stock monitoring failed:', error);
      addNotificationToHistory({
        type: 'systemUpdate',
        title: 'Low Stock Monitoring Error',
        message: `Low stock monitoring stopped unexpectedly: ${error.message || 'unknown error'}`,
        channels: ["system"]
      });
    });

  }, [products, settings, addNotificationToHistory, sendLowStockNotification]);

  // Function to get low stock products for display
  const getLowStockProducts = () => {
    if (!products || !settings) return [];
    
    const threshold = settings.lowStockThreshold || 10;
    return products.filter(product => parseInt(product.stock) <= threshold);
  };

  // Function to get critical stock products
  const getCriticalStockProducts = () => {
    if (!products || !settings) return [];
    
    const threshold = settings.lowStockThreshold || 10;
    const criticalThreshold = Math.floor(threshold / 2);
    return products.filter(product => parseInt(product.stock) <= criticalThreshold);
  };

  return {
    getLowStockProducts,
    getCriticalStockProducts,
    lowStockCount: getLowStockProducts().length,
    criticalStockCount: getCriticalStockProducts().length
  };
};
