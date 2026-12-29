import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import "./Customer.css";

function Customer() {
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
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
    assignedTo: "",
    notes: "",
  };

  const [form, setForm] = useState(initialForm);

  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      if (!isAdmin && !isEmployee) {
        setCustomers([]);
        return;
      }

      const endpoint = isAdmin
        ? "/customers"
        : "/customers/my-assigned";

      const response = await API.get(endpoint);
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

  // FETCH EMPLOYEES FOR ADMIN
  const fetchEmployees = async () => {
    if (!isAdmin) return;

    try {
      const response = await API.get("/employees");
      setEmployees(response.data.employees || []);
    } catch (error) {
      console.error("Fetch employees error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to fetch employees"
      );
    }
  };

  useEffect(() => {
    fetchCustomers();

    if (isAdmin) {
      fetchEmployees();
    }
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // OPEN ADD MODAL
  const openAddModal = () => {
    if (!isAdmin) return;

    setEditingId(null);
    setForm({ ...initialForm });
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
      assignedTo: customer.assignedTo
        ? String(customer.assignedTo)
        : "",
      notes: customer.notes || "",
    });

    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm({ ...initialForm });
  };

  // SAVE / UPDATE CUSTOMER
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      const customerData = { ...form };

      if (isAdmin) {
        customerData.assignedTo = form.assignedTo
          ? Number(form.assignedTo)
          : null;
      } else {
        delete customerData.assignedTo;
      }

      if (editingId) {
        await API.put(
          `/customers/${editingId}`,
          customerData
        );

        alert("Customer updated successfully!");
      } else {
        if (!isAdmin) {
          alert("Only Admin can add customers.");
          return;
        }

        await API.post("/customers", customerData);
        alert("Customer added successfully!");
      }

      setShowModal(false);
      setEditingId(null);
      setForm({ ...initialForm });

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

  // DELETE CUSTOMER - ADMIN ONLY
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/customers/${id}`);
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

  // FORMAT WHATSAPP NUMBER
  const getWhatsAppNumber = (phone) => {
    let number = String(phone || "").replace(/\D/g, "");

    if (number.startsWith("0")) {
      number = number.substring(1);
    }

    if (number.length === 10) {
      number = "91" + number;
    }

    return number.length >= 11 ? number : "";
  };

  // SEARCH CUSTOMERS
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText) ||
      customer.phone?.toLowerCase().includes(searchText) ||
      customer.company?.toLowerCase().includes(searchText) ||
      customer.city?.toLowerCase().includes(searchText) ||
      customer.assignedToName?.toLowerCase().includes(searchText)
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
              type="button"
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
                  {isAdmin && <th>Assigned Employee</th>}
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="customer-empty"
                    >
                      Loading customers...
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="customer-empty"
                    >
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => {
                    const whatsappNumber = getWhatsAppNumber(
                      customer.phone
                    );

                    return (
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

                        {isAdmin && (
                          <td>
                            {customer.assignedToName || "Unassigned"}
                          </td>
                        )}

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

                        {/* ACTIONS */}
                        <td>
                          <div className="customer-actions">

                            {/* EDIT */}
                            <button
                              type="button"
                              className="customer-edit-btn"
                              title="Edit Customer"
                              onClick={() => handleEdit(customer)}
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>

                            {/* EMPLOYEE COMMUNICATION OPTIONS */}
                            {isEmployee && (
                              <>
                                {/* CALL */}
                                {customer.phone ? (
                                  <a
                                    href={`tel:${customer.phone}`}
                                    className="customer-edit-btn"
                                    title="Call Customer"
                                  >
                                    <i className="bi bi-telephone-fill"></i>
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    className="customer-edit-btn"
                                    title="Phone number not available"
                                    disabled
                                  >
                                    <i className="bi bi-telephone-fill"></i>
                                  </button>
                                )}

                                {/* WHATSAPP */}
                                {whatsappNumber ? (
                                  <a
                                    href={`https://wa.me/${whatsappNumber}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="customer-edit-btn"
                                    title="WhatsApp Chat"
                                  >
                                    <i className="bi bi-whatsapp"></i>
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    className="customer-edit-btn"
                                    title="Valid phone number not available"
                                    disabled
                                  >
                                    <i className="bi bi-whatsapp"></i>
                                  </button>
                                )}

                                {/* EMAIL */}
                                {customer.email ? (
                                  <a
                                    href={`mailto:${customer.email}`}
                                    className="customer-edit-btn"
                                    title="Send Email"
                                  >
                                    <i className="bi bi-envelope-fill"></i>
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    className="customer-edit-btn"
                                    title="Email not available"
                                    disabled
                                  >
                                    <i className="bi bi-envelope-fill"></i>
                                  </button>
                                )}
                              </>
                            )}

                            {/* DELETE - ADMIN ONLY */}
                            {isAdmin && (
                              <button
                                type="button"
                                className="customer-delete-btn"
                                title="Delete Customer"
                                onClick={() => handleDelete(customer.id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            )}

                          </div>
                        </td>
                      </tr>
                    );
                  })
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
            onClick={closeModal}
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
                  type="button"
                  className="customer-close-btn"
                  onClick={closeModal}
                  disabled={saving}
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

                  {isAdmin && (
                    <div className="customer-form-group full-width">
                      <label>Assign Employee</label>
                      <select
                        name="assignedTo"
                        value={form.assignedTo}
                        onChange={handleChange}
                      >
                        <option value="">Unassigned</option>
                        {employees.map((employee) => (
                          <option
                            key={employee.id}
                            value={employee.id}
                          >
                            {employee.name} ({employee.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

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
                    onClick={closeModal}
                    disabled={saving}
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