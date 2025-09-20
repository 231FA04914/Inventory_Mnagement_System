import { createContext, useContext, useState, useCallback } from "react";
import invoiceService from "../services/InvoiceService.js";

const BillingContext = createContext();

export const useBilling = () => {
  const context = useContext(BillingContext);
  if (!context) {
    throw new Error("useBilling must be used within a BillingProvider");
  }
  return context;
};

export const BillingProvider = ({ children }) => {
  // Invoice state
  const [invoices, setInvoices] = useState([
    {
      id: "INV-001",
      invoiceNumber: "INV-2024-001",
      customerName: "John Doe",
      customerEmail: "john@example.com",
      customerPhone: "+1234567890",
      customerAddress: "123 Main St, City, State 12345",
      items: [
        { id: 1, name: "Laptop", quantity: 2, price: 50000, total: 100000 },
        { id: 2, name: "Mouse", quantity: 5, price: 500, total: 2500 }
      ],
      subtotal: 102500,
      taxRate: 18,
      taxAmount: 18450,
      discount: 5000,
      totalAmount: 115950,
      status: "paid",
      createdDate: "2024-12-20",
      dueDate: "2024-12-27",
      paidDate: "2024-12-21",
      notes: "Thank you for your business!"
    },
    {
      id: "INV-002",
      invoiceNumber: "INV-2024-002",
      customerName: "Jane Smith",
      customerEmail: "jane@example.com",
      customerPhone: "+1234567891",
      customerAddress: "456 Oak Ave, City, State 12345",
      items: [
        { id: 3, name: "Keyboard", quantity: 3, price: 1500, total: 4500 },
        { id: 4, name: "Monitor", quantity: 1, price: 15000, total: 15000 }
      ],
      subtotal: 19500,
      taxRate: 18,
      taxAmount: 3510,
      discount: 0,
      totalAmount: 23010,
      status: "pending",
      createdDate: "2024-12-19",
      dueDate: "2024-12-26",
      paidDate: null,
      notes: "Payment due within 7 days"
    }
  ]);

  const [currentInvoice, setCurrentInvoice] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    items: [],
    taxRate: 18,
    discount: 0,
    notes: "",
    dueDate: ""
  });

  const [isLoading, setIsLoading] = useState(false);

  // Generate next invoice number
  const generateInvoiceNumber = useCallback(() => {
    const year = new Date().getFullYear();
    const existingNumbers = invoices
      .map(inv => inv.invoiceNumber)
      .filter(num => num.startsWith(`INV-${year}-`))
      .map(num => parseInt(num.split('-')[2]))
      .filter(num => !isNaN(num));
    
    const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    return `INV-${year}-${String(nextNumber).padStart(3, '0')}`;
  }, [invoices]);

  // Calculate invoice totals
  const calculateInvoiceTotals = useCallback((items, taxRate = 18, discount = 0) => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount - discount;
    
    return {
      subtotal,
      taxAmount,
      totalAmount: Math.max(0, totalAmount)
    };
  }, []);

  // Add item to current invoice
  const addItemToInvoice = useCallback((product, quantity, price) => {
    const newItem = {
      id: product.id,
      name: product.name,
      quantity: parseInt(quantity),
      price: parseFloat(price),
      total: parseInt(quantity) * parseFloat(price)
    };

    setCurrentInvoice(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  }, []);

  // Remove item from current invoice
  const removeItemFromInvoice = useCallback((itemId) => {
    setCurrentInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  }, []);

  // Update item in current invoice
  const updateItemInInvoice = useCallback((itemId, quantity, price) => {
    setCurrentInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === itemId 
          ? { ...item, quantity: parseInt(quantity), price: parseFloat(price), total: parseInt(quantity) * parseFloat(price) }
          : item
      )
    }));
  }, []);

  // Create new invoice
  const createInvoice = useCallback(async (invoiceData) => {
    setIsLoading(true);
    try {
      const invoiceNumber = generateInvoiceNumber();
      const totals = calculateInvoiceTotals(invoiceData.items, invoiceData.taxRate, invoiceData.discount);
      
      const newInvoice = {
        id: `INV-${Date.now()}`,
        invoiceNumber,
        ...invoiceData,
        ...totals,
        status: "pending",
        createdDate: new Date().toISOString().split('T')[0],
        paidDate: null
      };

      setInvoices(prev => [newInvoice, ...prev]);
      
      // Reset current invoice
      setCurrentInvoice({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        customerAddress: "",
        items: [],
        taxRate: 18,
        discount: 0,
        notes: "",
        dueDate: ""
      });

      return newInvoice;
    } catch (error) {
      console.error('Failed to create invoice:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [generateInvoiceNumber, calculateInvoiceTotals]);

  // Update invoice status
  const updateInvoiceStatus = useCallback((invoiceId, status) => {
    setInvoices(prev => prev.map(invoice => 
      invoice.id === invoiceId 
        ? { 
            ...invoice, 
            status,
            paidDate: status === 'paid' ? new Date().toISOString().split('T')[0] : null
          }
        : invoice
    ));
  }, []);

  // Delete invoice
  const deleteInvoice = useCallback((invoiceId) => {
    setInvoices(prev => prev.filter(invoice => invoice.id !== invoiceId));
  }, []);

  // Generate PDF invoice
  const generateInvoicePDF = useCallback(async (invoice) => {
    setIsLoading(true);
    try {
      const pdfBlob = await invoiceService.generatePDF(invoice);
      return pdfBlob;
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get invoice statistics
  const getInvoiceStats = useCallback(() => {
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
    const pendingInvoices = invoices.filter(inv => inv.status === 'pending').length;
    const overdueInvoices = invoices.filter(inv => {
      if (inv.status !== 'pending') return false;
      const dueDate = new Date(inv.dueDate);
      const today = new Date();
      return dueDate < today;
    }).length;

    const totalRevenue = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const pendingAmount = invoices
      .filter(inv => inv.status === 'pending')
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    return {
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      totalRevenue,
      pendingAmount
    };
  }, [invoices]);

  const value = {
    // State
    invoices,
    currentInvoice,
    isLoading,
    
    // Actions
    setCurrentInvoice,
    addItemToInvoice,
    removeItemFromInvoice,
    updateItemInInvoice,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
    generateInvoicePDF,
    
    // Utilities
    generateInvoiceNumber,
    calculateInvoiceTotals,
    getInvoiceStats
  };

  return (
    <BillingContext.Provider value={value}>
      {children}
    </BillingContext.Provider>
  );
};
