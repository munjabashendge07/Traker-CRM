import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import "./Employee.css";

const API_URL = "http://localhost:5000/api/employees";

const Employee = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const token = localStorage.getItem("token");

  // FETCH EMPLOYEES
  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch employees");
      }

      setEmployees(data.employees || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD FORM
  const handleAdd = () => {
    setEditId(null);
    setFormData({
      name: "",
      email: "",
      password: "",
    });
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (employee) => {
    setEditId(employee.id);
    setFormData({
      name: employee.name,
      email: employee.email,
      password: "",
    });
    setShowForm(true);
  };

  // ADD / UPDATE EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editId
        ? `${API_URL}/${editId}`
        : API_URL;

      const method = editId ? "PUT" : "POST";

      const body = editId
        ? {
            name: formData.name,
            email: formData.email,
          }
        : formData;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      alert(data.message);

      setShowForm(false);
      setEditId(null);

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      fetchEmployees();
    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE EMPLOYEE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert(data.message);
      fetchEmployees();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="employee-page">

        <div className="employee-header">
          <div>
            <h2>Employee Management</h2>
            <p>Manage your CRM employees</p>
          </div>

          <button
            className="employee-add-btn"
            onClick={handleAdd}
          >
            + Add Employee
          </button>
        </div>

        <div className="employee-stats">
          <div className="employee-card">
            <h3>{employees.length}</h3>
            <p>Total Employees</p>
          </div>
        </div>

        <div className="employee-table-section">

          <input
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading employees...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.role}</td>
                    <td>
                      {employee.created_at
                        ? new Date(employee.created_at).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <button onClick={() => handleEdit(employee)}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(employee.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        {/* ADD / EDIT EMPLOYEE MODAL */}
{showForm && (
  <div className="employee-modal">
    <div className="employee-modal-content">

      <div className="employee-modal-header">
        <div>
          <h3>{editId ? "Edit Employee" : "Add Employee"}</h3>
          <p>Enter employee information below.</p>
        </div>

        <button
          type="button"
          className="employee-close-btn"
          onClick={() => setShowForm(false)}
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="employee-form-grid">

          <div className="employee-form-group">
            <label>Employee Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter employee name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="employee-form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {!editId && (
            <div className="employee-form-group employee-full-width">
              <label>Password *</label>
              <input
                type="password"
                name="password"
                placeholder="Enter employee password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          )}

        </div>

        <div className="employee-modal-actions">
          <button
            type="button"
            className="employee-cancel-btn"
            onClick={() => setShowForm(false)}
          >
            Cancel
          </button>

          <button type="submit" className="employee-save-btn">
            {editId ? "Update Employee" : "Save Employee"}
          </button>
        </div>
      </form>

    </div>
  </div>
)}


      </div>
    </Layout>
  );
};

export default Employee;