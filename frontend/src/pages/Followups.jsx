import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import "./Followups.css";

const API_URL = "http://localhost:5000/api";

function Followups() {
  const [followups, setFollowups] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  let currentUser = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const role = String(
    currentUser.role || currentUser.Role || ""
  ).toLowerCase();

  const isAdmin = role === "admin";
  const isEmployee = role === "employee";

  const initialForm = {
    relatedType: "Customer",
    relatedId: "",
    followupType: "Call",
    followupDate: "",
    followupTime: "",
    notes: "",
    status: "Pending",
    assignedTo: "",
  };

  const [form, setForm] = useState(initialForm);

  // FETCH FOLLOW-UPS
  const fetchFollowups = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/followups`,
        config
      );

      setFollowups(response.data.followups || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load follow-ups."
      );
    } finally {
      setLoading(false);
    }
  };

  // FETCH CUSTOMER AND LEAD OPTIONS
  const fetchOptions = async () => {
    try {
      if (isAdmin) {
        const [customerRes, leadRes] = await Promise.all([
          axios.get(`${API_URL}/customers`, config),
          axios.get(`${API_URL}/leads`, config),
        ]);

        setCustomers(customerRes.data.customers || []);
        setLeads(leadRes.data.leads || []);
      } else if (isEmployee) {
        const response = await axios.get(
          `${API_URL}/customers/my-assigned`,
          config
        );

        setCustomers(response.data.customers || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load customers and leads."
      );
    }
  };

  // FETCH EMPLOYEES
  const fetchEmployees = async () => {
    if (!isAdmin) return;

    try {
      const response = await axios.get(
        `${API_URL}/employees`,
        config
      );

      setEmployees(response.data.employees || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load employees."
      );
    }
  };

  useEffect(() => {
    if (isAdmin || isEmployee) {
      fetchFollowups();
      fetchOptions();
      fetchEmployees();
    } else {
      setError("Access denied. Only Admin and Employee can access Follow-ups.");
      setLoading(false);
    }
  }, []);

  // RESET FORM
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // OPEN ADD MODAL
  const openAddModal = () => {
    resetForm();
    setShowModal(true);
    setError("");
  };

  // OPEN EDIT MODAL
  const openEditModal = (item) => {
    const isCustomer = item.customerId != null;

    setForm({
      relatedType: isCustomer ? "Customer" : "Lead",

      relatedId: String(
        isCustomer ? item.customerId || "" : item.leadId || ""
      ),

      followupType: item.followupType || "Call",

      followupDate: item.followupDate
        ? String(item.followupDate).slice(0, 10)
        : "",

      followupTime: item.followupTime
        ? String(item.followupTime).slice(0, 5)
        : "",

      notes: item.notes || "",
      status: item.status || "Pending",

      assignedTo: item.assignedTo
        ? String(item.assignedTo)
        : "",
    });

    setEditingId(item.id);
    setShowModal(true);
    setError("");
  };

  // SUBMIT FOLLOW-UP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.followupDate) {
      alert("Please select follow-up date.");
      return;
    }

    if (!editingId && !form.relatedId) {
      alert("Please select a customer or lead.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      let data;

      if (isAdmin) {
        data = {
          customerId:
            form.relatedType === "Customer"
              ? Number(form.relatedId)
              : null,

          leadId:
            form.relatedType === "Lead"
              ? Number(form.relatedId)
              : null,

          followupType: form.followupType,
          followupDate: form.followupDate,
          followupTime: form.followupTime || null,
          notes: form.notes,
          status: form.status,

          assignedTo: form.assignedTo
            ? Number(form.assignedTo)
            : null,
        };
      } else {
        data = {
          followupType: form.followupType,
          followupDate: form.followupDate,
          followupTime: form.followupTime || null,
          notes: form.notes,
          status: form.status,
        };

        // Employee can create follow-up only for an assigned customer.
        if (!editingId) {
          data.customerId = Number(form.relatedId);
        }
      }

      if (editingId) {
        await axios.put(
          `${API_URL}/followups/${editingId}`,
          data,
          config
        );

        alert("Follow-up updated successfully.");
      } else {
        await axios.post(
          `${API_URL}/followups`,
          data,
          config
        );

        alert("Follow-up created successfully.");
      }

      setShowModal(false);
      resetForm();
      await fetchFollowups();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE FOLLOW-UP
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this follow-up?"
      )
    ) {
      return;
    }

    try {
      setError("");

      await axios.delete(
        `${API_URL}/followups/${id}`,
        config
      );

      alert("Follow-up deleted successfully.");
      await fetchFollowups();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete follow-up."
      );
    }
  };

  // QUICK STATUS UPDATE
  const handleStatusChange = async (item, status) => {
    try {
      setError("");

      await axios.put(
        `${API_URL}/followups/${item.id}`,
        { status },
        config
      );

      await fetchFollowups();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update status."
      );
    }
  };

  // SEARCH AND FILTER
  const filteredFollowups = followups.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.customerName || "").toLowerCase().includes(searchText) ||
      (item.leadName || "").toLowerCase().includes(searchText) ||
      (item.notes || "").toLowerCase().includes(searchText) ||
      (item.followupType || "").toLowerCase().includes(searchText) ||
      (item.assignedToName || "").toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "All" ||
      item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // STATISTICS
  const today = new Date().toLocaleDateString("en-CA");

  const todayCount = followups.filter(
    (item) =>
      String(item.followupDate).slice(0, 10) === today
  ).length;

  const upcomingCount = followups.filter(
    (item) =>
      String(item.followupDate).slice(0, 10) > today &&
      item.status === "Pending"
  ).length;

  const completedCount = followups.filter(
    (item) => item.status === "Completed"
  ).length;

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "-";

    const dateValue = String(date).slice(0, 10);
    const [year, month, day] = dateValue.split("-");

    return `${day}/${month}/${year}`;
  };

  const options =
    form.relatedType === "Customer"
      ? customers
      : leads;

  return (
    <Layout>
      <div className="followups-page">

        <div className="followups-header">
          <div>
            <h2>
              {isAdmin
                ? "Follow-ups Management"
                : "My Assigned Follow-ups"}
            </h2>

            <p>
              {isAdmin
                ? "Manage all customer and lead follow-up activities."
                : "View and manage your assigned follow-up activities."}
            </p>
          </div>

          {(isAdmin || isEmployee) && (
            <button
              className="followup-add-btn"
              onClick={openAddModal}
            >
              + Add Follow-up
            </button>
          )}
        </div>

        {error && (
          <div className="lead-alert error-alert">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {(isAdmin || isEmployee) && (
          <>
            <div className="followup-stats">

              <div className="followup-stat-card">
                <span>Total Follow-ups</span>
                <h3>{followups.length}</h3>
              </div>

              <div className="followup-stat-card">
                <span>Today's Follow-ups</span>
                <h3>{todayCount}</h3>
              </div>

              <div className="followup-stat-card">
                <span>Upcoming</span>
                <h3>{upcomingCount}</h3>
              </div>

              <div className="followup-stat-card">
                <span>Completed</span>
                <h3>{completedCount}</h3>
              </div>

            </div>

            <div className="followup-content">

              <div className="followup-toolbar">

                <input
                  type="text"
                  placeholder="Search follow-ups..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Missed">Missed</option>
                </select>

              </div>

              <div className="followup-table-wrapper">

                <table className="followup-table">

                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer / Lead</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Time</th>
                      {isAdmin && <th>Assigned To</th>}
                      <th>Notes</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan={isAdmin ? 9 : 8}
                          className="followup-empty"
                        >
                          Loading follow-ups...
                        </td>
                      </tr>
                    ) : filteredFollowups.length === 0 ? (
                      <tr>
                        <td
                          colSpan={isAdmin ? 9 : 8}
                          className="followup-empty"
                        >
                          No follow-ups found.
                        </td>
                      </tr>
                    ) : (
                      filteredFollowups.map((item) => (
                        <tr key={item.id}>

                          <td>#{item.id}</td>

                          <td>
                            <strong>
                              {item.customerName ||
                                item.leadName ||
                                "Not assigned"}
                            </strong>

                            <small>
                              {item.customerId != null
                                ? "Customer"
                                : "Lead"}
                            </small>
                          </td>

                          <td>{item.followupType}</td>

                          <td>{formatDate(item.followupDate)}</td>

                          <td>
                            {item.followupTime
                              ? String(item.followupTime).slice(0, 5)
                              : "-"}
                          </td>

                          {isAdmin && (
                            <td>
                              {item.assignedToName || "Unassigned"}
                            </td>
                          )}

                          <td className="followup-notes">
                            {item.notes || "-"}
                          </td>

                          <td>
                            <select
                              className={`followup-status ${
                                (item.status || "").toLowerCase()
                              }`}
                              value={item.status || "Pending"}
                              onChange={(e) =>
                                handleStatusChange(item, e.target.value)
                              }
                            >
                              <option value="Pending">Pending</option>
                              <option value="Completed">Completed</option>
                              <option value="Missed">Missed</option>
                            </select>
                          </td>

                          <td>
                            <div className="followup-actions">

                              <button
                                className="followup-edit-btn"
                                onClick={() => openEditModal(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="followup-delete-btn"
                                onClick={() => handleDelete(item.id)}
                              >
                                Delete
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>

                </table>

              </div>
            </div>
          </>
        )}

        {/* ADD / EDIT MODAL */}
        {showModal && (isAdmin || isEmployee) && (
          <div className="followup-modal-overlay">

            <div className="followup-modal">

              <div className="followup-modal-header">
                <h3>
                  {editingId ? "Edit Follow-up" : "Add New Follow-up"}
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>

                <div className="followup-form-grid">

                  {isAdmin && (
                    <>
                      <div className="followup-form-group">
                        <label>Related To</label>

                        <select
                          value={form.relatedType}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              relatedType: e.target.value,
                              relatedId: "",
                            })
                          }
                        >
                          <option value="Customer">Customer</option>
                          <option value="Lead">Lead</option>
                        </select>
                      </div>

                      <div className="followup-form-group">
                        <label>Select {form.relatedType}</label>

                        <select
                          required
                          value={form.relatedId}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              relatedId: e.target.value,
                            })
                          }
                        >
                          <option value="">
                            Select {form.relatedType}
                          </option>

                          {options.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name || item.Name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {isEmployee && (
                    <div className="followup-form-group full-width">
                      <label>Select Assigned Customer</label>

                      <select
                        required
                        value={form.relatedId}
                        disabled={!!editingId}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            relatedId: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Customer</option>

                        {customers.map((customer) => (
                          <option key={customer.id} value={customer.id}>
                            {customer.name || customer.Name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="followup-form-group">
                    <label>Follow-up Type</label>

                    <select
                      value={form.followupType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          followupType: e.target.value,
                        })
                      }
                    >
                      <option value="Call">Call</option>
                      <option value="Meeting">Meeting</option>
                      <option value="Email">Email</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>

                  <div className="followup-form-group">
                    <label>Date</label>

                    <input
                      type="date"
                      required
                      value={form.followupDate}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          followupDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="followup-form-group">
                    <label>Time</label>

                    <input
                      type="time"
                      value={form.followupTime}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          followupTime: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="followup-form-group">
                    <label>Status</label>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Completed">Completed</option>
                      <option value="Missed">Missed</option>
                    </select>
                  </div>

                  {isAdmin && (
                    <div className="followup-form-group">
                      <label>Assign Employee</label>

                      <select
                        value={form.assignedTo}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            assignedTo: e.target.value,
                          })
                        }
                      >
                        <option value="">Unassigned</option>

                        {employees.map((employee) => (
                          <option key={employee.id} value={employee.id}>
                            {employee.name} ({employee.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="followup-form-group full-width">
                    <label>Notes</label>

                    <textarea
                      rows="4"
                      placeholder="Enter follow-up notes..."
                      value={form.notes}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          notes: e.target.value,
                        })
                      }
                    />
                  </div>

                </div>

                <div className="followup-modal-footer">

                  <button
                    type="button"
                    className="followup-cancel-btn"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="followup-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Follow-up"
                      : "Save Follow-up"}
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

export default Followups;