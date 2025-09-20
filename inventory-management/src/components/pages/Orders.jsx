import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import RoleGuard from "../RoleGuard";
import "../styles/global.css";

const Orders = () => {
  const { hasPermission, user } = useAuth();
  
  const [orders, setOrders] = useState([
    { id: 1, customer: "John Doe", product: "Laptop", quantity: 2, status: "Pending", type: "Outgoing" },
    { id: 2, customer: "Jane Smith", product: "Keyboard", quantity: 5, status: "Shipped", type: "Outgoing" },
    { id: 3, supplier: "Tech Supplies Co", product: "Mouse", quantity: 50, status: "Received", type: "Incoming" },
  ]);

  const [form, setForm] = useState({ customer: "", supplier: "", product: "", quantity: "", status: "", type: "" });
  const [editingId, setEditingId] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation based on order type
    if (form.type === "Incoming") {
      if (!form.supplier || !form.product || !form.quantity || !form.status) return;
    } else {
      if (!form.customer || !form.product || !form.quantity || !form.status) return;
    }

    if (editingId) {
      setOrders(
        orders.map((o) =>
          o.id === editingId ? { ...o, ...form, id: editingId } : o
        )
      );
      setEditingId(null);
    } else {
      setOrders([...orders, { id: Date.now(), ...form }]);
    }
    setForm({ customer: "", supplier: "", product: "", quantity: "", status: "", type: "" });
  };

  const handleEdit = (o) => {
    setForm({
      customer: o.customer || "",
      supplier: o.supplier || "",
      product: o.product,
      quantity: o.quantity,
      status: o.status,
      type: o.type
    });
    setEditingId(o.id);
  };

  const handleDelete = (id) => setOrders(orders.filter((o) => o.id !== id));

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📋 Order Management</h1>
        <p>Manage customer orders and track order status</p>
        {hasPermission("orders_add_incoming") && !hasPermission("orders_full") && (
          <div className="access-level">
            Staff Access - Can Add Incoming Orders Only
          </div>
        )}
      </div>

      <RoleGuard permission={["orders_full", "orders_add_incoming"]}>
        <form className="product-form" onSubmit={handleSubmit}>
          {/* Order Type Selection */}
          <select name="type" value={form.type} onChange={handleChange} required>
            <option value="">Select Order Type</option>
            <RoleGuard permission="orders_full">
              <option value="Outgoing">Outgoing (Customer Order)</option>
            </RoleGuard>
            <option value="Incoming">Incoming (Supplier Order)</option>
          </select>

          {/* Customer field - only for outgoing orders */}
          {form.type === "Outgoing" && (
            <RoleGuard permission="orders_full">
              <input
                name="customer"
                placeholder="Customer Name"
                value={form.customer}
                onChange={handleChange}
                required
              />
            </RoleGuard>
          )}

          {/* Supplier field - only for incoming orders */}
          {form.type === "Incoming" && (
            <input
              name="supplier"
              placeholder="Supplier Name"
              value={form.supplier}
              onChange={handleChange}
              required
            />
          )}

          <input
            name="product"
            placeholder="Product"
            value={form.product}
            onChange={handleChange}
            required
          />
          <input
            name="quantity"
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />
          
          {/* Status options based on order type */}
          <select name="status" value={form.status} onChange={handleChange} required>
            <option value="">Select Status</option>
            {form.type === "Outgoing" && (
              <>
                <option value="Pending">Pending</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </>
            )}
            {form.type === "Incoming" && (
              <>
                <option value="Ordered">Ordered</option>
                <option value="In Transit">In Transit</option>
                <option value="Received">Received</option>
              </>
            )}
          </select>
          
          <button type="submit">
            {editingId ? "Update Order" : "Add Order"}
          </button>
        </form>
      </RoleGuard>

      <div className="table-section">
        <h2>📋 Orders List</h2>
        <div className="table-container">
          <table className="data-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Customer/Supplier</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>
                <span className={`order-type ${o.type?.toLowerCase()}`}>
                  {o.type === "Incoming" ? "📥 In" : "📤 Out"}
                </span>
              </td>
              <td>{o.customer || o.supplier}</td>
              <td>{o.product}</td>
              <td>{o.quantity}</td>
              <td>
                <span className={`status-badge ${o.status?.toLowerCase().replace(' ', '-')}`}>
                  {o.status}
                </span>
              </td>
              <td>
                <RoleGuard permission="orders_full">
                  <button onClick={() => handleEdit(o)}>✏️ Edit</button>
                  <button onClick={() => handleDelete(o.id)}>🗑️ Delete</button>
                </RoleGuard>
                <RoleGuard permission="orders_add_incoming" fallback={null}>
                  {o.type === "Incoming" && (
                    <button onClick={() => handleEdit(o)}>✏️ Edit</button>
                  )}
                </RoleGuard>
              </td>
            </tr>
          ))}
        </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Orders;
