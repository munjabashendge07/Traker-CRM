import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import "./Customer.css";

const API_URL = "http://localhost:5000/api/customers";

function Customer() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = String(user.role || user.Role || "").toLowerCase();

  const isAdmin = userRole === "admin";
  const isEmployee = userRole === "employee";

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    company: "",
    city: "",
    address: "",
    status: "Active",
    notes: "",
  };

  const [form, setForm] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  // FETCH CUSTOMERS BASED ON ROLE
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      if (!isAdmin && !isEmployee) {
        setCustomers([]);
        return;
      }

      const endpoint = isAdmin
        ? API_URL
        : `${API_URL}/my-assigned`;

      const response = await axios.get(endpoint, {
        headers: getHeaders(),
      });

      setCustomers(response.data.customers || []);
    } catch (error) {
      console.error("Fetch customers error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to fetch customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD MODAL - ADMIN ONLY
  const openAddModal = () => {
    if (!isAdmin) return;

    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (customer) => {
    setEditingId(customer.id);

    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      city: customer.city || "",
      address: customer.address || "",
      status: customer.status || "Active",
      notes: customer.notes || "",
    });

    setShowModal(true);
  };

  // SAVE / UPDATE CUSTOMER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          form,
          { headers: getHeaders() }
        );

        alert("Customer updated successfully!");
      } else {
        if (!isAdmin) {
          alert("Only Admin can add customers.");
          return;
        }

        await axios.post(API_URL, form, {
          headers: getHeaders(),
        });

        alert("Customer added successfully!");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchCustomers();
    } catch (error) {
      console.error("Save customer error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to save customer"
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE CUSTOMER
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: getHeaders(),
      });

      alert("Customer deleted successfully!");

      await fetchCustomers();
    } catch (error) {
      console.error("Delete customer error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to delete customer"
      );
    }
  };

  // SEARCH
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText) ||
      customer.phone?.toLowerCase().includes(searchText) ||
      customer.company?.toLowerCase().includes(searchText) ||
      customer.city?.toLowerCase().includes(searchText)
    );
  });

  const activeCustomers = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) => customer.status === "Inactive"
  ).length;

  if (!isAdmin && !isEmployee) {
    return (
      <Layout>
        <div className="customer-page">
          <h2>Access denied</h2>
          <p>You do not have permission to access Customers.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="customer-page">

        {/* HEADER */}
        <div className="customer-header">
          <div>
            <h1>Customers</h1>
            <p>
              {isAdmin
                ? "Manage and maintain all customer relationships."
                : "Manage your assigned customers."}
            </p>
          </div>

          {isAdmin && (
            <button
              className="customer-add-btn"
              onClick={openAddModal}
            >
              <i className="bi bi-plus-lg"></i>
              Add New Customer
            </button>
          )}
        </div>

        {/* STATISTICS */}
        <div className="customer-stats">

          <div className="customer-stat-card">
            <div className="customer-stat-icon total">
              <i className="bi bi-people"></i>
            </div>
            <div>
              <p>{isAdmin ? "Total Customers" : "My Customers"}</p>
              <h2>{customers.length}</h2>
            </div>
          </div>

          <div className="customer-stat-card">
            <div className="customer-stat-icon active">
              <i className="bi bi-person-check"></i>
            </div>
            <div>
              <p>Active Customers</p>
              <h2>{activeCustomers}</h2>
            </div>
          </div>

          <div className="customer-stat-card">
            <div className="customer-stat-icon inactive">
              <i className="bi bi-person-x"></i>
            </div>
            <div>
              <p>Inactive Customers</p>
              <h2>{inactiveCustomers}</h2>
            </div>
          </div>

        </div>

        {/* CUSTOMER TABLE */}
        <div className="customer-table-container">

          <div className="customer-table-header">
            <div>
              <h2>
                {isAdmin ? "Customer List" : "My Assigned Customers"}
              </h2>
              <p>
                {isAdmin
                  ? "View and manage all your customers."
                  : "View and manage customers assigned to you."}
              </p>
            </div>

            <div className="customer-search">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="customer-table-scroll">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Company</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="customer-empty">
                      Loading customers...
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="customer-empty">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-name-cell">
                          <div className="customer-avatar">
                            {customer.name?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{customer.name}</strong>
                            <small>
                              {customer.email || "No email"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone || "-"}</td>
                      <td>{customer.company || "-"}</td>
                      <td>{customer.city || "-"}</td>

                      <td>
                        <span
                          className={`customer-status ${
                            customer.status === "Active"
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {customer.status || "-"}
                        </span>
                      </td>

                      <td>
                        <div className="customer-actions">
                          <button
                            className="customer-edit-btn"
                            title="Edit"
                            onClick={() => handleEdit(customer)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            className="customer-delete-btn"
                            title="Delete"
                            onClick={() => handleDelete(customer.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="customer-table-footer">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>

        </div>

        {/* ADD / EDIT MODAL */}
        {showModal && (
          <div
            className="customer-modal-overlay"
            onClick={() => setShowModal(false)}
          >
            <div
              className="customer-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="customer-modal-header">
                <div>
                  <h2>
                    {editingId ? "Edit Customer" : "Add New Customer"}
                  </h2>
                  <p>Enter customer information below.</p>
                </div>

                <button
                  className="customer-close-btn"
                  onClick={() => setShowModal(false)}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="customer-form-grid">

                  <div className="customer-form-group">
                    <label>Customer Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter customer name"
                      required
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Company</label>
                    <input
                      type="text"
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="Enter company name"
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Status</label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="customer-form-group full-width">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Enter customer address"
                      rows="2"
                    />
                  </div>

                  <div className="customer-form-group full-width">
                    <label>Notes</label>
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Enter additional notes"
                      rows="3"
                    />
                  </div>

                </div>

                <div className="customer-modal-footer">
                  <button
                    type="button"
                    className="customer-cancel-btn"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="customer-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Customer"
                        : "Save Customer"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}

export default Customer;