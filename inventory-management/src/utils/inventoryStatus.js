export const getStockThresholds = (settings) => {
  const threshold = settings?.lowStockThreshold || 10;
  return {
    threshold,
    criticalThreshold: Math.floor(threshold / 2)
  };
};

export const getStockStatus = (product, settings) => {
  const { threshold, criticalThreshold } = getStockThresholds(settings);
  const stock = parseInt(product?.stock);

  if (stock <= criticalThreshold) return 'critical';
  if (stock <= threshold) return 'low';
  return 'normal';
};

export const getStockStatusClass = (product, settings) =>
  `stock-${getStockStatus(product, settings)}`;

export const filterLowStockProducts = (products, settings) => {
  const { threshold } = getStockThresholds(settings);
  return (products || []).filter(product => parseInt(product.stock) <= threshold);
};

export const filterCriticalStockProducts = (products, settings) => {
  const { criticalThreshold } = getStockThresholds(settings);
  return (products || []).filter(product => parseInt(product.stock) <= criticalThreshold);
};

export const getDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) return null;
  return Math.ceil((new Date(expiryDate) - new Date()) / 86400000);
};

export const getExpiryThresholds = (settings) => ({
  warningDays: settings?.expiryWarningDays || 7,
  criticalDays: settings?.criticalExpiryDays || 3
});

export const getExpiryStatus = (product, settings) => {
  const daysUntilExpiry = getDaysUntilExpiry(product?.expiryDate);
  if (daysUntilExpiry === null) return { status: 'none', daysUntilExpiry: null };

  const { warningDays, criticalDays } = getExpiryThresholds(settings);
  if (daysUntilExpiry < 0) return { status: 'expired', daysUntilExpiry };
  if (daysUntilExpiry <= criticalDays) return { status: 'critical', daysUntilExpiry };
  if (daysUntilExpiry <= warningDays) return { status: 'warning', daysUntilExpiry };
  return { status: 'normal', daysUntilExpiry };
};

export const getExpiryStatusClass = (status) => {
  const classes = {
    none: 'expiry-none',
    expired: 'expiry-expired',
    critical: 'expiry-critical',
    warning: 'expiry-warning',
    normal: 'expiry-normal'
  };
  return classes[status] || classes.none;
};

export const filterExpiringProducts = (products, settings) =>
  (products || []).filter(product => {
    const { status } = getExpiryStatus(product, settings);
    return status === 'warning' || status === 'critical';
  });

export const filterCriticalExpiryProducts = (products, settings) =>
  (products || []).filter(product => getExpiryStatus(product, settings).status === 'critical');

export const filterExpiredProducts = (products, settings) =>
  (products || []).filter(product => getExpiryStatus(product, settings).status === 'expired');
