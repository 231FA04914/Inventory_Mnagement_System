import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "../styles/global.css";

const UserManagement = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([
    { 
      id: 1, 
      name: "Admin User", 
      email: "admin@inventory.com", 
      role: "Admin", 
      status: "Active",
      lastLogin: "2025-09-16"
    },
    { 
      id: 2, 
      name: "Staff User", 
      email: "staff@inventory.com", 
      role: "Staff", 
      status: "Active",
      lastLogin: "2025-09-15"
    },
    { 
      id: 3, 
      name: "John Manager", 
      email: "john@inventory.com", 
      role: "Staff", 
      status: "Inactive",
      lastLogin: "2025-09-10"
    }
  ]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Staff",
    status: "Active"
  });
  const [editingId, setEditingId] = useState(null);

  // Redirect if not admin
  if (!isAdmin()) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>🚫 Access Denied</h1>
          <p>You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;

    if (editingId) {
      setUsers(users.map(u => 
        u.id === editingId 
          ? { ...u, ...form, id: editingId }
          : u
      ));
      setEditingId(null);
    } else {
      setUsers([...users, { 
        id: Date.now(), 
        ...form, 
        lastLogin: "Never"
      }]);
    }
    setForm({ name: "", email: "", role: "Staff", status: "Active" });
  };

  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    });
    setEditingId(user.id);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleStatus = (id) => {
    setUsers(users.map(u => 
      u.id === id 
        ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
        : u
    ));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>👥 User Management</h1>
        <p>Manage system users and their permissions</p>
      </div>
      
      <div className="content-grid">
          <div className="summary-card">
            <h3>Total Users</h3>
            <p>{users.length}</p>
          </div>
          <div className="summary-card">
            <h3>Active Users</h3>
            <p>{users.filter(u => u.status === "Active").length}</p>
          </div>
          <div className="summary-card">
            <h3>Admin Users</h3>
            <p>{users.filter(u => u.role === "Admin").length}</p>
          </div>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="Staff">Staff</option>
            <option value="Admin">Admin</option>
          </select>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button type="submit">
            {editingId ? "Update User" : "Add User"}
          </button>
        </form>

        <div className="table-section">
          <h2>👥 Users List</h2>
          <div className="table-container">
            <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role.toLowerCase()}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.status.toLowerCase()}`}>
                    {user.status}
                  </span>
                </td>
                <td>{user.lastLogin}</td>
                <td>
                  <button onClick={() => handleEdit(user)}>✏️ Edit</button>
                  <button onClick={() => toggleStatus(user.id)}>
                    {user.status === "Active" ? "🚫 Deactivate" : "✅ Activate"}
                  </button>
                  <button onClick={() => handleDelete(user.id)}>🗑️ Delete</button>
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

export default UserManagement;
