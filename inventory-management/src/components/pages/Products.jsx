import { useState } from "react";
import { useInventory } from "../../contexts/InventoryContext";
import { useAuth } from "../../contexts/AuthContext";
import { useForm } from "../../hooks/useForm";
import { usePaginatedList } from "../../hooks/usePaginatedList";
import Pagination from "../Pagination";
import {
  filterCriticalExpiryProducts,
  filterCriticalStockProducts,
  filterExpiredProducts,
  filterExpiringProducts,
  filterLowStockProducts,
  getDaysUntilExpiry,
  getExpiryStatus,
  getExpiryStatusClass,
  getStockStatusClass
} from "../../utils/inventoryStatus";
import { dayLabel } from "../../utils/format";
import RoleGuard from "../RoleGuard";
import "../styles/global.css";

const categories = [
  "Electronics",
  "Fruits",
  "Vegetables",
  "Dairy",
  "Bakery",
  "Grains",
  "Meat",
  "Beverages",
];

const units = ["kg", "liters", "packets", "pieces", "dozen", "loaves", "cups", "containers", "bottles", "cans", "boxes"];

const Products = () => {
  const { hasPermission, isAdmin, user } = useAuth();
  
  // Use global inventory context with safe defaults
  const { 
    products = [], 
    settings = {}, 
    addProduct = () => {}, 
    updateProduct = () => {}, 
    deleteProduct = () => {} 
  } = useInventory() || {};

  // Debug: Log products count
  console.log('Products page - products count:', products.length);

  const { values: form, setValues, handleChange, reset } = useForm({
    name: "",
    category: "",
    stock: "",
    unit: "",
    expiryDate: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const itemsPerPage = 5;

  // ✅ Add / Update product
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.stock || !form.unit) return;

    if (editingId) {
      updateProduct(editingId, {
        name: form.name,
        category: form.category,
        stock: form.stock,
        unit: form.unit,
        expiryDate: form.expiryDate || null
      });
      setEditingId(null);
    } else {
      addProduct({
        name: form.name,
        category: form.category,
        stock: form.stock,
        unit: form.unit,
        expiryDate: form.expiryDate || null,
      });
    }
    reset();
  };

  // ✅ Edit product
  const handleEdit = (product) => {
    setValues({
      name: product.name,
      category: product.category,
      stock: product.stock,
      unit: product.unit,
      expiryDate: product.expiryDate || "",
    });
    setEditingId(product.id);
  };

  // ✅ Delete product
  const handleDelete = (id) => deleteProduct(id);

  // ✅ Update stock only (for staff users)
  const handleStockUpdate = (product) => {
    const newStock = prompt(`Update stock for ${product.name}:`, product.stock);
    if (newStock !== null && newStock !== "" && !isNaN(newStock)) {
      updateProduct(product.id, {
        ...product,
        stock: parseInt(newStock)
      });
    }
  };

  // ✅ Search filter with low stock and expiry filtering
  const filteredProducts = products.filter((p) => {
    // Handle special filters
    if (search === "low-stock-filter") {
      return filterLowStockProducts([p], settings).length > 0;
    }
    if (search === "critical-stock-filter") {
      return filterCriticalStockProducts([p], settings).length > 0;
    }
    if (search === "expiring-filter") {
      return filterExpiringProducts([p], settings).length > 0;
    }
    if (search === "critical-expiry-filter") {
      return filterCriticalExpiryProducts([p], settings).length > 0;
    }
    if (search === "expired-filter") {
      return filterExpiredProducts([p], settings).length > 0;
    }
    
    // Regular search
    if (search === "") return true;
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    );
  });

  // ✅ Pagination
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    pageItems: paginatedProducts
  } = usePaginatedList(filteredProducts, itemsPerPage);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📦 Product Management</h1>
        <p>Manage your inventory products and stock levels</p>
      </div>

      {/* User Role Display */}
      <div className="role-display">
        <span className="user-info">Logged in as: <strong>{user?.name}</strong> ({user?.role})</span>
        {hasPermission("products_view") && !hasPermission("products_full") && (
          <span className="access-level">View Only Access - Can Update Stock</span>
        )}
      </div>

      {/* ✅ Product Form (Only Admin can add/edit products) */}
      <RoleGuard permission="products_full">
        <form className="product-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
          />
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">Select Category</option>
            {categories.map((c, i) => (
              <option key={i} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
          />
          <select
            name="unit"
            value={form.unit}
            onChange={handleChange}
          >
            <option value="">Select Unit</option>
            {units.map((u, i) => (
              <option key={i} value={u}>
                {u}
              </option>
            ))}
          </select>
          <input
            type="date"
            name="expiryDate"
            placeholder="Expiry Date (Optional)"
            value={form.expiryDate}
            onChange={handleChange}
            title="Leave empty for non-perishable items"
          />
          <button type="submit">
            {editingId ? "Update" : "Add"} Product
          </button>
        </form>
      </RoleGuard>

      {/* ✅ Search and Filters */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by name or category..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Stock and Expiry Filters */}
      <div className="filter">
        <label>Stock Filters:</label>
        <button 
          onClick={() => setSearch("")}
          className={search === "" ? "active" : ""}
        >
          All Products
        </button>
        <button 
          onClick={() => {
            setSearch("low-stock-filter");
            setCurrentPage(1);
          }}
          className={search === "low-stock-filter" ? "active" : ""}
        >
          Low Stock ({filterLowStockProducts(products, settings).length})
        </button>
        <button 
          onClick={() => {
            setSearch("critical-stock-filter");
            setCurrentPage(1);
          }}
          className={search === "critical-stock-filter" ? "active" : ""}
        >
          Critical Stock ({filterCriticalStockProducts(products, settings).length})
        </button>
      </div>

      {/* Expiry Filters */}
      <div className="filter">
        <label>Expiry Filters:</label>
        <button 
          onClick={() => {
            setSearch("expiring-filter");
            setCurrentPage(1);
          }}
          className={search === "expiring-filter" ? "active" : ""}
        >
          ⚠️ Expiring Soon ({filterExpiringProducts(products, settings).length})
        </button>
        <button 
          onClick={() => {
            setSearch("critical-expiry-filter");
            setCurrentPage(1);
          }}
          className={search === "critical-expiry-filter" ? "active" : ""}
        >
          🚨 Critical Expiry ({filterCriticalExpiryProducts(products, settings).length})
        </button>
        <button 
          onClick={() => {
            setSearch("expired-filter");
            setCurrentPage(1);
          }}
          className={search === "expired-filter" ? "active" : ""}
        >
          💀 Expired ({filterExpiredProducts(products, settings).length})
        </button>
      </div>

      {/* ✅ Product Table */}
      <table className="products-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Unit</th>
            <th>Expiry Date</th>
            <th>Expiry Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map((p) => {
              const expiryStatus = getExpiryStatus(p, settings);
              const daysUntilExpiry = getDaysUntilExpiry(p.expiryDate);
              
              return (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td className={getStockStatusClass(p, settings)}>
                    {p.stock}
                    {filterLowStockProducts([p], settings).length > 0 && (
                      <span style={{marginLeft: '0.5rem', fontSize: '0.8rem'}}>
                        {filterCriticalStockProducts([p], settings).length > 0 ? '🚨' : '⚠️'}
                      </span>
                    )}
                  </td>
                  <td>{p.unit}</td>
                  <td>
                    {p.expiryDate ? (
                      <span className={getExpiryStatusClass(expiryStatus.status)}>
                        {new Date(p.expiryDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span style={{color: '#666', fontStyle: 'italic'}}>No expiry</span>
                    )}
                  </td>
                  <td className={getExpiryStatusClass(expiryStatus.status)}>
                    {p.expiryDate ? (
                      <>
                        {expiryStatus.status === 'expired' && (
                          <span>💀 Expired ({Math.abs(daysUntilExpiry)} days ago)</span>
                        )}
                        {expiryStatus.status === 'critical' && (
                          <span>🚨 Expires in {dayLabel(daysUntilExpiry)}</span>
                        )}
                        {expiryStatus.status === 'warning' && (
                          <span>⚠️ Expires in {daysUntilExpiry} days</span>
                        )}
                        {expiryStatus.status === 'normal' && (
                          <span>✅ {daysUntilExpiry} days left</span>
                        )}
                      </>
                    ) : (
                      <span style={{color: '#666'}}>N/A</span>
                    )}
                  </td>
                  <td>
                    <RoleGuard permission="products_full">
                      <button onClick={() => handleEdit(p)}>✏️ Edit</button>
                      <button onClick={() => handleDelete(p.id)}>🗑️ Delete</button>
                    </RoleGuard>
                    <RoleGuard permission="products_update_stock">
                      <button onClick={() => handleStockUpdate(p)}>📊 Update Stock</button>
                    </RoleGuard>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7} style={{ textAlign: "center" }}>
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ✅ Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        startIndex={(currentPage - 1) * itemsPerPage}
        pageSize={itemsPerPage}
      />
    </div>
  );
};

export default Products;
