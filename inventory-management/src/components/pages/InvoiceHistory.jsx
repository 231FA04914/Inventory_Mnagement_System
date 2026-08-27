import { useState } from "react";
import { useBilling } from "../../contexts/BillingContext";
import { useNotification } from "../../contexts/NotificationContext";
import invoiceService from "../../services/InvoiceService";
import "../styles/global.css";

const InvoiceHistory = () => {
  const { 
    invoices, 
    updateInvoiceStatus, 
    deleteInvoice, 
    generateInvoicePDF,
    getInvoiceStats,
    isLoading 
  } = useBilling();
  
  const { addNotificationToHistory } = useNotification();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Get invoice statistics
  const stats = getInvoiceStats();

  // Filter invoices based on search and status
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + itemsPerPage);

  // Handle status update
  const handleStatusUpdate = (invoiceId, newStatus) => {
    updateInvoiceStatus(invoiceId, newStatus);
    addNotificationToHistory({
      type: 'billing',
      title: 'Status Updated',
      message: `Invoice status updated to ${newStatus}.`,
      channels: ["system"]
    });
  };

  // Handle invoice deletion
  const handleDeleteInvoice = (invoiceId, invoiceNumber) => {
    if (window.confirm(`Are you sure you want to delete invoice ${invoiceNumber}?`)) {
      deleteInvoice(invoiceId);
      addNotificationToHistory({
        type: 'billing',
        title: 'Invoice Deleted',
        message: `Invoice ${invoiceNumber} has been deleted.`,
        channels: ["system"]
      });
    }
  };

  // Handle PDF generation and download
  const handleDownloadPDF = async (invoice) => {
    try {
      const pdfBlob = await generateInvoicePDF(invoice);
      invoiceService.downloadInvoice(invoice, pdfBlob);
      
      addNotificationToHistory({
        type: 'billing',
        title: 'PDF Generated',
        message: `Invoice ${invoice.invoiceNumber} downloaded successfully.`,
        channels: ["system"]
      });
    } catch (error) {
      console.error(`Failed to download invoice ${invoice.invoiceNumber}:`, error);
      addNotificationToHistory({
        type: 'billing',
        title: 'Download Failed',
        message: `Failed to download invoice ${invoice.invoiceNumber}: ${error.message || 'unexpected error'}. Please try again.`,
        channels: ["system"]
      });
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'paid': return 'status-badge status-paid';
      case 'pending': return 'status-badge status-pending';
      case 'overdue': return 'status-badge status-overdue';
      default: return 'status-badge';
    }
  };

  // Check if invoice is overdue
  const isOverdue = (invoice) => {
    return invoiceService.isOverdue(invoice);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return invoiceService.formatCurrency(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📋 Invoice History</h1>
        <p>Manage and track all your invoices</p>
      </div>

      {/* Statistics Cards */}
      <div className="content-grid">
        <div className="summary-card">
          <h3>Total Invoices</h3>
          <p className="stat-number">{stats.totalInvoices}</p>
        </div>
        <div className="summary-card">
          <h3>Paid Invoices</h3>
          <p className="stat-number text-success">{stats.paidInvoices}</p>
        </div>
        <div className="summary-card">
          <h3>Pending Invoices</h3>
          <p className="stat-number text-warning">{stats.pendingInvoices}</p>
        </div>
        <div className="summary-card">
          <h3>Overdue Invoices</h3>
          <p className="stat-number text-danger">{stats.overdueInvoices}</p>
        </div>
        <div className="summary-card">
          <h3>Total Revenue</h3>
          <p className="stat-number text-success">{formatCurrency(stats.totalRevenue)}</p>
        </div>
        <div className="summary-card">
          <h3>Pending Amount</h3>
          <p className="stat-number text-warning">{formatCurrency(stats.pendingAmount)}</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="info-card">
        <div className="filters-section">
          <div className="search-controls">
            <div className="search-group">
              <input
                type="text"
                placeholder="Search by customer name, invoice number, or email..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="status-filter"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="table-section">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedInvoices.length > 0 ? (
                paginatedInvoices.map((invoice) => (
                  <tr key={invoice.id} className={isOverdue(invoice) ? 'overdue-row' : ''}>
                    <td>
                      <strong>{invoice.invoiceNumber}</strong>
                    </td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">{invoice.customerName}</div>
                        <div className="customer-email">{invoice.customerEmail}</div>
                      </div>
                    </td>
                    <td>{formatDate(invoice.createdDate)}</td>
                    <td>
                      <span className={isOverdue(invoice) ? 'text-danger' : ''}>
                        {formatDate(invoice.dueDate)}
                        {isOverdue(invoice) && ' ⚠️'}
                      </span>
                    </td>
                    <td>
                      <strong>{formatCurrency(invoice.totalAmount)}</strong>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(isOverdue(invoice) ? 'overdue' : invoice.status)}>
                        {isOverdue(invoice) ? 'Overdue' : invoice.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleDownloadPDF(invoice)}
                          className="btn-action btn-download"
                          disabled={isLoading}
                          title="Download PDF"
                        >
                          📄
                        </button>
                        
                        {invoice.status === 'pending' && (
                          <button
                            onClick={() => handleStatusUpdate(invoice.id, 'paid')}
                            className="btn-action btn-success"
                            title="Mark as Paid"
                          >
                            ✅
                          </button>
                        )}
                        
                        {invoice.status === 'paid' && (
                          <button
                            onClick={() => handleStatusUpdate(invoice.id, 'pending')}
                            className="btn-action btn-warning"
                            title="Mark as Pending"
                          >
                            ⏳
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleDeleteInvoice(invoice.id, invoice.invoiceNumber)}
                          className="btn-action btn-danger"
                          title="Delete Invoice"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No invoices match your search criteria.' 
                      : 'No invoices found. Create your first invoice!'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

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
                ({filteredInvoices.length} invoice{filteredInvoices.length !== 1 ? 's' : ''})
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
      <div className="quick-actions">
        <div className="info-card">
          <h3>Quick Actions</h3>
          <div className="action-grid">
            <button 
              onClick={() => window.location.href = '/billing'}
              className="quick-action-btn"
            >
              📄 Create New Invoice
            </button>
            <button 
              onClick={() => {
                const pendingInvoices = invoices.filter(inv => inv.status === 'pending');
                addNotificationToHistory({
                  type: 'billing',
                  title: 'Pending Invoices',
                  message: `You have ${pendingInvoices.length} pending invoices totaling ${formatCurrency(stats.pendingAmount)}.`,
                  channels: ["system"]
                });
              }}
              className="quick-action-btn"
            >
              ⏳ View Pending Summary
            </button>
            <button 
              onClick={() => {
                const overdueInvoices = invoices.filter(inv => invoiceService.isOverdue(inv));
                if (overdueInvoices.length > 0) {
                  addNotificationToHistory({
                    type: 'billing',
                    title: 'Overdue Invoices',
                    message: `You have ${overdueInvoices.length} overdue invoices that need attention.`,
                    channels: ["system"]
                  });
                } else {
                  addNotificationToHistory({
                    type: 'billing',
                    title: 'All Good!',
                    message: 'No overdue invoices found.',
                    channels: ["system"]
                  });
                }
              }}
              className="quick-action-btn"
            >
              ⚠️ Check Overdue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceHistory;
