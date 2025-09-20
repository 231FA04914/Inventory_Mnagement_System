import { useState } from "react";
import "../styles/global.css";

const Transactions = () => {
  const [products, setProducts] = useState([
    { id: 1, name: "Apples", stock: 50, unit: "kg" },
    { id: 2, name: "Milk", stock: 30, unit: "liters" },
    { id: 3, name: "Bread", stock: 20, unit: "packets" },
  ]);

  const [transactions, setTransactions] = useState([]);

  const [form, setForm] = useState({
    type: "Sale",
    productId: "",
    quantity: "",
    customer: "",
    supplier: "",
  });

  const [error, setError] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.productId || !form.quantity) {
      setError("⚠️ Please select a product and enter quantity.");
      return;
    }

    const qty = parseInt(form.quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      setError("⚠️ Quantity must be a positive number.");
      return;
    }

    const productIndex = products.findIndex(
      (p) => p.id === parseInt(form.productId, 10)
    );
    if (productIndex === -1) {
      setError("⚠️ Invalid product selection.");
      return;
    }

    let updatedProducts = [...products];
    let updatedStock = updatedProducts[productIndex].stock;

    if (form.type === "Sale") {
      if (updatedStock < qty) {
        setError("❌ Not enough stock available!");
        return;
      }
      updatedStock -= qty;
    } else {
      updatedStock += qty;
    }

    updatedProducts[productIndex].stock = updatedStock;
    setProducts(updatedProducts);

    // ✅ Save transaction history
    const newTransaction = {
      id: Date.now(),
      type: form.type,
      product: updatedProducts[productIndex].name,
      quantity: qty,
      unit: updatedProducts[productIndex].unit,
      customer: form.type === "Sale" ? form.customer || "-" : "-",
      supplier: form.type === "Purchase" ? form.supplier || "-" : "-",
      date: new Date().toISOString().split("T")[0], // yyyy-mm-dd
    };

    setTransactions([newTransaction, ...transactions]);

    // Reset form
    setForm({
      type: "Sale",
      productId: "",
      quantity: "",
      customer: "",
      supplier: "",
    });
  };

  // ✅ Filtered transactions by date
  const filteredTransactions = filterDate
    ? transactions.filter((t) => t.date === filterDate)
    : transactions;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💳 Transactions</h1>
        <p>Manage sales and purchases, track inventory changes</p>
      </div>

      {error && <p className="error-message">{error}</p>}

      <form className="product-form" onSubmit={handleSubmit}>
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="Sale">Sale</option>
          <option value="Purchase">Purchase</option>
        </select>

        <select name="productId" value={form.productId} onChange={handleChange}>
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.stock} {p.unit})
            </option>
          ))}
        </select>

        <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={form.quantity}
          onChange={handleChange}
        />

        {form.type === "Sale" && (
          <input
            type="text"
            name="customer"
            placeholder="Customer Name"
            value={form.customer}
            onChange={handleChange}
          />
        )}

        {form.type === "Purchase" && (
          <input
            type="text"
            name="supplier"
            placeholder="Supplier Name"
            value={form.supplier}
            onChange={handleChange}
          />
        )}

        <button type="submit">Add Transaction</button>
      </form>

      {/* ✅ Stock Table */}
      <div className="table-section">
        <h2>📦 Current Stock</h2>
        <div className="table-container">
          <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Stock</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.stock}</td>
                <td>{p.unit}</td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>

      {/* ✅ Transaction History */}
      <div className="table-section">
        <h2>📋 Transaction History</h2>

        <div className="filter">
          <label>Filter by Date: </label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <button type="button" onClick={() => setFilterDate("")}>
            Clear
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Customer</th>
              <th>Supplier</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((t) => (
                <tr key={t.id}>
                  <td>{t.date}</td>
                  <td
                    style={{
                      color: t.type === "Sale" ? "green" : "blue",
                      fontWeight: "bold",
                    }}
                  >
                    {t.type}
                  </td>
                  <td>{t.product}</td>
                  <td>{t.quantity}</td>
                  <td>{t.unit}</td>
                  <td>{t.customer}</td>
                  <td>{t.supplier}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  No transactions found
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
