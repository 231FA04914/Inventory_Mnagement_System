export const calculateInvoiceTotals = (items, taxRate = 18, discount = 0) => {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const totalAmount = subtotal + taxAmount - discount;
  const round = value => Math.round(value * 100) / 100;

  return {
    subtotal: round(subtotal),
    taxAmount: round(taxAmount),
    totalAmount: round(Math.max(0, totalAmount))
  };
};

export const isInvoiceOverdue = (invoice) =>
  invoice.status === 'pending' && new Date(invoice.dueDate) < new Date();
