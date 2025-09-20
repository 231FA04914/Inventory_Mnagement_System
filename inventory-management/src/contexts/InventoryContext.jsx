import { createContext, useContext, useState, useEffect } from "react";

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    console.warn("useInventory must be used within an InventoryProvider");
    return {
      products: [],
      settings: {},
      getLowStockProducts: () => [],
      getCriticalStockProducts: () => [],
      getExpiringProducts: () => [],
      getCriticalExpiryProducts: () => [],
      getExpiredProducts: () => [],
      getDaysUntilExpiry: () => 0,
      addProduct: () => {},
      updateProduct: () => {},
      deleteProduct: () => {},
      lowStockCount: 0,
      criticalStockCount: 0,
      expiringProductsCount: 0,
      criticalExpiryCount: 0,
      expiredProductsCount: 0
    };
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  // Global products state - 100 diverse inventory items
  const [products, setProducts] = useState([
    // Electronics (20 items)
    { id: 1, name: "Laptop", stock: 15, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 2, name: "Desktop Computer", stock: 8, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 3, name: "Keyboard", stock: 45, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 4, name: "Mouse", stock: 3, unit: "pieces", category: "Electronics", expiryDate: null }, // Critical stock
    { id: 5, name: "Monitor 24 inch", stock: 12, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 6, name: "Printer", stock: 6, unit: "pieces", category: "Electronics", expiryDate: null }, // Low stock
    { id: 7, name: "Scanner", stock: 4, unit: "pieces", category: "Electronics", expiryDate: null }, // Low stock
    { id: 8, name: "Webcam", stock: 25, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 9, name: "Headphones", stock: 30, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 10, name: "Speakers", stock: 18, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 11, name: "Tablet", stock: 9, unit: "pieces", category: "Electronics", expiryDate: null }, // Low stock
    { id: 12, name: "Smartphone", stock: 22, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 13, name: "Router", stock: 14, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 14, name: "USB Cable", stock: 85, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 15, name: "Power Bank", stock: 35, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 16, name: "Hard Drive 1TB", stock: 16, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 17, name: "SSD 500GB", stock: 20, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 18, name: "RAM 8GB", stock: 28, unit: "pieces", category: "Electronics", expiryDate: null },
    { id: 19, name: "Graphics Card", stock: 5, unit: "pieces", category: "Electronics", expiryDate: null }, // Low stock
    { id: 20, name: "Motherboard", stock: 7, unit: "pieces", category: "Electronics", expiryDate: null }, // Low stock

    // Fruits (15 items)
    { id: 21, name: "Apples", stock: 45, unit: "kg", category: "Fruits", expiryDate: "2024-12-28" },
    { id: 22, name: "Bananas", stock: 30, unit: "kg", category: "Fruits", expiryDate: "2024-12-25" },
    { id: 23, name: "Oranges", stock: 25, unit: "kg", category: "Fruits", expiryDate: "2024-12-30" },
    { id: 24, name: "Grapes", stock: 8, unit: "kg", category: "Fruits", expiryDate: "2024-12-24" }, // Low stock, expires soon
    { id: 25, name: "Strawberries", stock: 12, unit: "kg", category: "Fruits", expiryDate: "2024-12-23" },
    { id: 26, name: "Mangoes", stock: 18, unit: "kg", category: "Fruits", expiryDate: "2024-12-26" },
    { id: 27, name: "Pineapples", stock: 15, unit: "pieces", category: "Fruits", expiryDate: "2025-01-05" },
    { id: 28, name: "Watermelons", stock: 10, unit: "pieces", category: "Fruits", expiryDate: "2025-01-02" },
    { id: 29, name: "Lemons", stock: 22, unit: "kg", category: "Fruits", expiryDate: "2025-01-10" },
    { id: 30, name: "Avocados", stock: 14, unit: "pieces", category: "Fruits", expiryDate: "2024-12-27" },
    { id: 31, name: "Kiwis", stock: 16, unit: "kg", category: "Fruits", expiryDate: "2025-01-08" },
    { id: 32, name: "Peaches", stock: 9, unit: "kg", category: "Fruits", expiryDate: "2024-12-26" }, // Low stock
    { id: 33, name: "Plums", stock: 11, unit: "kg", category: "Fruits", expiryDate: "2024-12-29" },
    { id: 34, name: "Cherries", stock: 6, unit: "kg", category: "Fruits", expiryDate: "2024-12-24" }, // Low stock
    { id: 35, name: "Pomegranates", stock: 13, unit: "pieces", category: "Fruits", expiryDate: "2025-01-15" },

    // Vegetables (15 items)
    { id: 36, name: "Tomatoes", stock: 35, unit: "kg", category: "Vegetables", expiryDate: "2024-12-26" },
    { id: 37, name: "Potatoes", stock: 80, unit: "kg", category: "Vegetables", expiryDate: "2025-02-15" },
    { id: 38, name: "Onions", stock: 60, unit: "kg", category: "Vegetables", expiryDate: "2025-01-30" },
    { id: 39, name: "Carrots", stock: 25, unit: "kg", category: "Vegetables", expiryDate: "2025-01-20" },
    { id: 40, name: "Broccoli", stock: 18, unit: "kg", category: "Vegetables", expiryDate: "2024-12-25" },
    { id: 41, name: "Spinach", stock: 12, unit: "kg", category: "Vegetables", expiryDate: "2024-12-24" },
    { id: 42, name: "Lettuce", stock: 20, unit: "pieces", category: "Vegetables", expiryDate: "2024-12-26" },
    { id: 43, name: "Cucumbers", stock: 28, unit: "kg", category: "Vegetables", expiryDate: "2024-12-28" },
    { id: 44, name: "Bell Peppers", stock: 15, unit: "kg", category: "Vegetables", expiryDate: "2024-12-27" },
    { id: 45, name: "Cauliflower", stock: 14, unit: "pieces", category: "Vegetables", expiryDate: "2024-12-29" },
    { id: 46, name: "Cabbage", stock: 22, unit: "pieces", category: "Vegetables", expiryDate: "2025-01-05" },
    { id: 47, name: "Green Beans", stock: 16, unit: "kg", category: "Vegetables", expiryDate: "2024-12-27" },
    { id: 48, name: "Corn", stock: 30, unit: "pieces", category: "Vegetables", expiryDate: "2024-12-30" },
    { id: 49, name: "Mushrooms", stock: 8, unit: "kg", category: "Vegetables", expiryDate: "2024-12-25" }, // Low stock
    { id: 50, name: "Garlic", stock: 25, unit: "kg", category: "Vegetables", expiryDate: "2025-03-01" },

    // Dairy (10 items)
    { id: 51, name: "Whole Milk", stock: 40, unit: "liters", category: "Dairy", expiryDate: "2024-12-26" },
    { id: 52, name: "Skim Milk", stock: 25, unit: "liters", category: "Dairy", expiryDate: "2024-12-25" },
    { id: 53, name: "Cheese Slices", stock: 30, unit: "packets", category: "Dairy", expiryDate: "2025-01-15" },
    { id: 54, name: "Butter", stock: 18, unit: "packets", category: "Dairy", expiryDate: "2025-01-20" },
    { id: 55, name: "Yogurt", stock: 35, unit: "cups", category: "Dairy", expiryDate: "2024-12-28" },
    { id: 56, name: "Cream", stock: 12, unit: "liters", category: "Dairy", expiryDate: "2024-12-27" },
    { id: 57, name: "Cottage Cheese", stock: 15, unit: "containers", category: "Dairy", expiryDate: "2025-01-02" },
    { id: 58, name: "Eggs", stock: 60, unit: "dozen", category: "Dairy", expiryDate: "2025-01-10" },
    { id: 59, name: "Ice Cream", stock: 22, unit: "containers", category: "Dairy", expiryDate: "2025-03-15" },
    { id: 60, name: "Sour Cream", stock: 14, unit: "containers", category: "Dairy", expiryDate: "2025-01-05" },

    // Bakery (10 items)
    { id: 61, name: "White Bread", stock: 25, unit: "loaves", category: "Bakery", expiryDate: "2024-12-24" },
    { id: 62, name: "Whole Wheat Bread", stock: 20, unit: "loaves", category: "Bakery", expiryDate: "2024-12-25" },
    { id: 63, name: "Croissants", stock: 18, unit: "pieces", category: "Bakery", expiryDate: "2024-12-23" },
    { id: 64, name: "Bagels", stock: 30, unit: "pieces", category: "Bakery", expiryDate: "2024-12-26" },
    { id: 65, name: "Muffins", stock: 24, unit: "pieces", category: "Bakery", expiryDate: "2024-12-25" },
    { id: 66, name: "Donuts", stock: 36, unit: "pieces", category: "Bakery", expiryDate: "2024-12-24" },
    { id: 67, name: "Cookies", stock: 45, unit: "packets", category: "Bakery", expiryDate: "2025-02-01" },
    { id: 68, name: "Cake", stock: 8, unit: "pieces", category: "Bakery", expiryDate: "2024-12-26" }, // Low stock
    { id: 69, name: "Pastries", stock: 15, unit: "pieces", category: "Bakery", expiryDate: "2024-12-25" },
    { id: 70, name: "Pizza Dough", stock: 12, unit: "packets", category: "Bakery", expiryDate: "2024-12-28" },

    // Grains (10 items)
    { id: 71, name: "White Rice", stock: 150, unit: "kg", category: "Grains", expiryDate: "2025-12-01" },
    { id: 72, name: "Brown Rice", stock: 80, unit: "kg", category: "Grains", expiryDate: "2025-10-15" },
    { id: 73, name: "Wheat Flour", stock: 120, unit: "kg", category: "Grains", expiryDate: "2025-08-20" },
    { id: 74, name: "Oats", stock: 60, unit: "kg", category: "Grains", expiryDate: "2025-09-10" },
    { id: 75, name: "Quinoa", stock: 25, unit: "kg", category: "Grains", expiryDate: "2025-11-05" },
    { id: 76, name: "Barley", stock: 40, unit: "kg", category: "Grains", expiryDate: "2025-10-01" },
    { id: 77, name: "Pasta", stock: 85, unit: "packets", category: "Grains", expiryDate: "2025-06-15" },
    { id: 78, name: "Noodles", stock: 70, unit: "packets", category: "Grains", expiryDate: "2025-07-20" },
    { id: 79, name: "Cereal", stock: 45, unit: "boxes", category: "Grains", expiryDate: "2025-05-30" },
    { id: 80, name: "Bread Crumbs", stock: 30, unit: "packets", category: "Grains", expiryDate: "2025-04-15" },

    // Meat (10 items)
    { id: 81, name: "Chicken Breast", stock: 25, unit: "kg", category: "Meat", expiryDate: "2024-12-25" },
    { id: 82, name: "Ground Beef", stock: 20, unit: "kg", category: "Meat", expiryDate: "2024-12-24" },
    { id: 83, name: "Pork Chops", stock: 15, unit: "kg", category: "Meat", expiryDate: "2024-12-26" },
    { id: 84, name: "Salmon Fillet", stock: 12, unit: "kg", category: "Meat", expiryDate: "2024-12-23" },
    { id: 85, name: "Shrimp", stock: 8, unit: "kg", category: "Meat", expiryDate: "2024-12-24" }, // Low stock
    { id: 86, name: "Turkey Slices", stock: 18, unit: "packets", category: "Meat", expiryDate: "2024-12-28" },
    { id: 87, name: "Ham", stock: 14, unit: "kg", category: "Meat", expiryDate: "2024-12-30" },
    { id: 88, name: "Bacon", stock: 22, unit: "packets", category: "Meat", expiryDate: "2025-01-05" },
    { id: 89, name: "Sausages", stock: 16, unit: "packets", category: "Meat", expiryDate: "2024-12-27" },
    { id: 90, name: "Tuna Cans", stock: 50, unit: "cans", category: "Meat", expiryDate: "2026-03-15" },

    // Beverages (10 items)
    { id: 91, name: "Orange Juice", stock: 30, unit: "liters", category: "Beverages", expiryDate: "2024-12-28" },
    { id: 92, name: "Apple Juice", stock: 25, unit: "liters", category: "Beverages", expiryDate: "2024-12-30" },
    { id: 93, name: "Coca Cola", stock: 60, unit: "cans", category: "Beverages", expiryDate: "2025-06-15" },
    { id: 94, name: "Pepsi", stock: 55, unit: "cans", category: "Beverages", expiryDate: "2025-07-20" },
    { id: 95, name: "Water Bottles", stock: 120, unit: "bottles", category: "Beverages", expiryDate: "2025-12-31" },
    { id: 96, name: "Energy Drinks", stock: 40, unit: "cans", category: "Beverages", expiryDate: "2025-08-10" },
    { id: 97, name: "Coffee", stock: 35, unit: "packets", category: "Beverages", expiryDate: "2025-10-01" },
    { id: 98, name: "Tea Bags", stock: 80, unit: "boxes", category: "Beverages", expiryDate: "2025-11-15" },
    { id: 99, name: "Sports Drinks", stock: 45, unit: "bottles", category: "Beverages", expiryDate: "2025-09-05" },
    { id: 100, name: "Smoothies", stock: 20, unit: "bottles", category: "Beverages", expiryDate: "2024-12-26" }
  ]);

  // Global settings state
  const [settings, setSettings] = useState({
    lowStockThreshold: 10,
    expiryWarningDays: 7, // Warn when products expire within 7 days
    criticalExpiryDays: 3, // Critical alert when products expire within 3 days
    notifications: {
      lowStock: true,
      expiryWarning: true,
      newOrders: true,
      systemUpdates: false,
      email: true,
      sms: true,
      push: false
    },
    notificationContacts: {
      email: "admin@company.com",
      phone: "+1234567890"
    },
    companyName: "Inventory Management System",
    currency: "₹",
    backup: {
      autoBackup: true,
      backupFrequency: "daily"
    },
    userId: "admin-001"
  });

  // Calculate low stock metrics
  const getLowStockProducts = () => {
    const threshold = settings.lowStockThreshold;
    return products.filter(product => parseInt(product.stock) <= threshold);
  };

  const getCriticalStockProducts = () => {
    const threshold = settings.lowStockThreshold;
    const criticalThreshold = Math.floor(threshold / 2);
    return products.filter(product => parseInt(product.stock) <= criticalThreshold);
  };

  const lowStockCount = getLowStockProducts().length;
  const criticalStockCount = getCriticalStockProducts().length;

  // Expiry date utility functions
  const getDaysUntilExpiry = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };//calculate days until expiry

  const getExpiringProducts = () => {
    const warningDays = settings.expiryWarningDays;
    return products.filter(product => {
      if (!product.expiryDate) return false;
      const daysUntilExpiry = getDaysUntilExpiry(product.expiryDate);
      return daysUntilExpiry !== null && daysUntilExpiry <= warningDays && daysUntilExpiry >= 0;
    });
  };//get products expiring within warning days

  const getCriticalExpiryProducts = () => {
    const criticalDays = settings.criticalExpiryDays;
    return products.filter(product => {
      if (!product.expiryDate) return false;
      const daysUntilExpiry = getDaysUntilExpiry(product.expiryDate);
      return daysUntilExpiry !== null && daysUntilExpiry <= criticalDays && daysUntilExpiry >= 0;
    });
  };//get products expiring within crtical days

  const getExpiredProducts = () => {
    return products.filter(product => {
      if (!product.expiryDate) return false;
      const daysUntilExpiry = getDaysUntilExpiry(product.expiryDate);
      return daysUntilExpiry !== null && daysUntilExpiry < 0;
    });
  };//get already expired products

  const expiringProductsCount = getExpiringProducts().length;
  const criticalExpiryCount = getCriticalExpiryProducts().length;
  const expiredProductsCount = getExpiredProducts().length;

  // Functions to update products
  const addProduct = (product) => {
    const newProduct = {
      ...product,
      id: Date.now() + Math.random()
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id, updatedProduct) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, ...updatedProduct } : p
    ));
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Function to update settings
  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const value = {
    products,
    setProducts,
    settings,
    updateSettings,
    getLowStockProducts,
    getCriticalStockProducts,
    lowStockCount,
    criticalStockCount,
    // Expiry date functions
    getDaysUntilExpiry,
    getExpiringProducts,
    getCriticalExpiryProducts,
    getExpiredProducts,
    expiringProductsCount,
    criticalExpiryCount,
    expiredProductsCount,
    addProduct,
    updateProduct,
    deleteProduct
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
