import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import "./Leads.css";

const API_URL = "http://localhost:5000/api/leads";
const EMPLOYEE_API = "http://localhost:5000/api/employees";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  city: "",
  source: "Other",
  notes: "",
  assignedTo: "",
};

function Leads() {
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  let currentUser = {};
  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const role = String(currentUser.role || currentUser.Role || "").toLowerCase();
  const isAdmin = role === "admin";
  const isEmployee = role === "employee";

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(API_URL);
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    if (!isAdmin) return;

    try {
      const data = await apiRequest(EMPLOYEE_API);
      setEmployees(Array.isArray(data.employees) ? data.employees : []);
    } catch (err) {
      setError("Employees could not be loaded: " + err.message);
    }
  };

  useEffect(() => {
    if (isAdmin || isEmployee) {
      fetchLeads();
      fetchEmployees();
    } else {
      setError("Access denied. Only Admin and Employee can access Leads.");
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAddForm = () => {
    if (!isAdmin) return;

    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const openEditForm = (lead) => {
    setForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      city: lead.city || "",
      source: lead.source || "Other",
      notes: lead.notes || "",
      assignedTo: lead.assignedTo ? String(lead.assignedTo) : "",
    });

    setEditingId(lead.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingId && !isAdmin) {
      setError("Only Admin can add new leads.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        city: form.city.trim(),
        source: form.source,
        notes: form.notes,
      };

      // Only Admin can assign leads to employees.
      if (isAdmin) {
        payload.assignedTo = form.assignedTo
          ? Number(form.assignedTo)
          : null;
      }

      await apiRequest(url, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(
        editingId
          ? "Lead updated successfully."
          : "Lead added successfully."
      );

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchLeads();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) {
      return;
    }

    try {
      setError("");

      await apiRequest(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      setSuccess("Lead deleted successfully.");
      await fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (lead, status) => {
    try {
      setError("");

      await apiRequest(`${API_URL}/${lead.id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });

      setSuccess("Lead status updated successfully.");
      await fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.city,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

      const matchesStatus =
        statusFilter === "All" ||
        (lead.status || "New") === statusFilter;

      const matchesSource =
        sourceFilter === "All" ||
        (lead.source || "Other") === sourceFilter;

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [leads, search, statusFilter, sourceFilter]);

  const counts = {
    total: leads.length,
    new: leads.filter((l) => (l.status || "New") === "New").length,
    followUp: leads.filter((l) => l.status === "Follow-up").length,
    converted: leads.filter((l) => l.status === "Converted").length,
  };

  const statusClass = (status) =>
    `lead-status status-${(status || "New").toLowerCase().replaceAll(" ", "-")}`;

  return (
    <Layout>
      <div className="leads-page">

        <div className="leads-heading">
          <div>
            <h1>{isAdmin ? "Lead Management" : "My Assigned Leads"}</h1>
            <p>
              {isAdmin
                ? "Manage, track and organize all business leads."
                : "View and manage leads assigned to you."}
            </p>
          </div>

          {isAdmin && (
            <button className="lead-add-btn" onClick={openAddForm}>
              <i className="bi bi-plus-lg"></i> Add New Lead
            </button>
          )}
        </div>

        {error && (
          <div className="lead-alert error-alert">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="lead-alert success-alert">
            {success}
            <button onClick={() => setSuccess("")}>×</button>
          </div>
        )}

        {(isAdmin || isEmployee) && (
          <>
            <div className="lead-stats">
              {[
                ["Total Leads", counts.total, "bi-people", "blue"],
                ["New Leads", counts.new, "bi-person-plus", "cyan"],
                ["Follow-ups", counts.followUp, "bi-calendar-check", "orange"],
                ["Converted", counts.converted, "bi-check-circle", "green"],
              ].map(([label, count, icon, color]) => (
                <div className="lead-stat-card" key={label}>
                  <div className={`lead-stat-icon ${color}`}>
                    <i className={`bi ${icon}`}></i>
                  </div>
                  <div>
                    <span>{label}</span>
                    <h2>{count}</h2>
                  </div>
                </div>
              ))}
            </div>

            {showForm && (
              <div className="lead-form-card">
                <div className="lead-form-heading">
                  <div>
                    <h2>{editingId ? "Edit Lead" : "Add New Lead"}</h2>
                    <p>Enter lead information below.</p>
                  </div>

                  <button
                    className="lead-close-btn"
                    type="button"
                    onClick={() => setShowForm(false)}
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="lead-form-grid">
                    <div className="lead-field">
                      <label>Full Name *</label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        required
                      />
                    </div>

                    <div className="lead-field">
                      <label>Phone Number *</label>
                      <input
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>

                    <div className="lead-field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Enter email"
                      />
                    </div>

                    <div className="lead-field">
                      <label>Company Name</label>
                      <input
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        placeholder="Enter company name"
                      />
                    </div>

                    <div className="lead-field">
                      <label>City</label>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                      />
                    </div>

                    <div className="lead-field">
                      <label>Lead Source</label>
                      <select
                        name="source"
                        value={form.source}
                        onChange={handleChange}
                      >
                        <option>Other</option>
                        <option>Website</option>
                        <option>Facebook</option>
                        <option>Instagram</option>
                        <option>LinkedIn</option>
                        <option>Referral</option>
                        <option>Advertisement</option>
                        <option>Direct</option>
                      </select>
                    </div>

                    {isAdmin && (
                      <div className="lead-field">
                        <label>Assign Employee</label>
                        <select
                          name="assignedTo"
                          value={form.assignedTo}
                          onChange={handleChange}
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

                    <div className="lead-field full-width">
                      <label>Notes</label>
                      <textarea
                        name="notes"
                        value={form.notes}
                        onChange={handleChange}
                        placeholder="Enter lead notes..."
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="lead-form-actions">
                    <button
                      type="button"
                      className="lead-cancel-btn"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="lead-save-btn"
                      disabled={saving}
                    >
                      {saving
                        ? "Saving..."
                        : editingId
                        ? "Update Lead"
                        : "Save Lead"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="lead-list-card">
              <div className="lead-list-heading">
                <div>
                  <h2>{isAdmin ? "All Leads" : "My Leads"}</h2>
                  <p>View and manage your leads.</p>
                </div>
                <span className="lead-count">
                  {filteredLeads.length} Leads
                </span>
              </div>

              <div className="lead-filters">
                <div className="lead-search">
                  <i className="bi bi-search"></i>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, phone..."
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option>New</option>
                  <option>Follow-up</option>
                  <option>Interested</option>
                  <option>Converted</option>
                  <option>Lost</option>
                </select>

                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                >
                  <option value="All">All Sources</option>
                  {[...new Set(leads.map((l) => l.source || "Other"))].map(
                    (source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    )
                  )}
                </select>
              </div>

              {loading ? (
                <div className="lead-empty">Loading leads...</div>
              ) : filteredLeads.length === 0 ? (
                <div className="lead-empty">
                  <i className="bi bi-inbox"></i>
                  <h3>No leads found</h3>
                  <p>Add a new lead or change your filters.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table lead-table">
                    <thead>
                      <tr>
                        <th>Lead Details</th>
                        <th>Company</th>
                        <th>Source</th>
                        {isAdmin && <th>Assigned To</th>}
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredLeads.map((lead) => (
                        <tr key={lead.id}>
                          <td>
                            <div className="lead-person">
                              <div className="lead-avatar">
                                {(lead.name || "L").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong>{lead.name}</strong>
                                <small>{lead.email || "No email"}</small>
                                <small>{lead.phone}</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <strong>{lead.company || "—"}</strong>
                            <small className="lead-city">{lead.city || "—"}</small>
                          </td>

                          <td>{lead.source || "Other"}</td>

                          {isAdmin && (
                            <td>{lead.assignedToName || "Unassigned"}</td>
                          )}

                          <td>
                            <select
                              className={statusClass(lead.status)}
                              value={lead.status || "New"}
                              onChange={(e) =>
                                handleStatusChange(lead, e.target.value)
                              }
                            >
                              <option>New</option>
                              <option>Follow-up</option>
                              <option>Interested</option>
                              <option>Converted</option>
                              <option>Lost</option>
                            </select>
                          </td>

                          <td>
                            <div className="lead-actions">
                              <button
                                title="Edit"
                                onClick={() => openEditForm(lead)}
                              >
                                <i className="bi bi-pencil-square"></i>
                              </button>

                              <button
                                title="Delete"
                                className="delete-action"
                                onClick={() => handleDelete(lead.id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

export default Leads;