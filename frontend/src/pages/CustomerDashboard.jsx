import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }, [navigate]);

  const fetchMyProfile = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      handleLogout();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setNotFound(false);

      const response = await API.get("/customers/my-profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const profile = response.data?.customer || response.data || null;

      if (!profile || (typeof profile === "object" && Object.keys(profile).length === 0)) {
        setCustomer(null);
        setNotFound(true);
      } else {
        setCustomer(profile);
      }
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        handleLogout();
        return;
      }

      if (status === 404) {
        setCustomer(null);
        setNotFound(true);
        return;
      }

      setError("Could not load your details");
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    let active = true;

    const loadInitialProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        handleLogout();
        return;
      }

      try {
        const response = await API.get("/customers/my-profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!active) return;

        const profile = response.data?.customer || response.data || null;

        if (!profile || (typeof profile === "object" && Object.keys(profile).length === 0)) {
          setCustomer(null);
          setNotFound(true);
        } else {
          setCustomer(profile);
        }
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;
        if (status === 401) {
          handleLogout();
          return;
        }
        if (status === 404) {
          setCustomer(null);
          setNotFound(true);
          return;
        }
        setError("Could not load your details");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialProfile();

    return () => {
      active = false;
    };
  }, [handleLogout]);

  const openEditProfile = () => {
    setEditForm({
      name: customer?.name || "",
      email: customer?.email || "",
      phone: customer?.phone || "",
    });
    setFeedback(null);
    setIsEditing(true);
  };

  const cancelEditProfile = () => {
    setIsEditing(false);
    setFeedback(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving) return;

    const trimmedName = editForm.name.trim();
    const trimmedEmail = editForm.email.trim().toLowerCase();
    const trimmedPhone = editForm.phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, "");

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setFeedback({
        type: "error",
        text: "Please enter a valid full name (2 to 100 characters).",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFeedback({
        type: "error",
        text: "Please enter a valid phone number (10 to 15 digits).",
      });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      handleLogout();
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);

      const response = await API.put(
        "/customers/my-profile",
        {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.user) {
        const nextUser = {
          ...user,
          name: response.data.user.name,
          email: response.data.user.email,
        };
        localStorage.setItem("user", JSON.stringify(nextUser));
        setUser(nextUser);
      }

      await fetchMyProfile();
      setIsEditing(false);
      setFeedback({
        type: "success",
        text: response.data?.message || "Profile updated successfully.",
      });
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setFeedback({
        type: "error",
        text:
          err.response?.data?.message ||
          "Could not update your profile. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    customer?.name || user.name || user.Name || "Customer";

  const assignedPerson =
    customer?.assignedToName ||
    (customer?.assignedTo ? `ID: ${customer.assignedTo}` : "");

  const profileFields = customer
    ? [
        { label: "Full Name", value: customer.name, icon: "bi-person" },
        { label: "Email Address", value: customer.email, icon: "bi-envelope" },
        { label: "Phone Number", value: customer.phone, icon: "bi-telephone" },
        { label: "Company", value: customer.company, icon: "bi-building" },
        { label: "City", value: customer.city, icon: "bi-geo-alt" },
        { label: "Address", value: customer.address, icon: "bi-house" },
        { label: "Status", value: customer.status, icon: "bi-check-circle", isStatus: true },
        ...(assignedPerson
          ? [
              {
                label: "Assigned Representative",
                value: assignedPerson,
                icon: "bi-person-badge",
              },
            ]
          : []),
        ...(customer.assignedToEmail
          ? [
              {
                label: "Representative Email",
                value: customer.assignedToEmail,
                icon: "bi-envelope-at",
              },
            ]
          : []),
        ...(customer.notes
          ? [
              {
                label: "Notes",
                value: customer.notes,
                icon: "bi-journal-text",
                fullWidth: true,
              },
            ]
          : []),
      ].filter((field) => field.value !== undefined && field.value !== null && String(field.value).trim() !== "")
    : [];

  return (
    <div className="cust-portal">
      <style>{`
        .cust-portal {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: #f4f9fe;
          color: #103765;
          font-family: "Segoe UI", Arial, sans-serif;
        }

        .cust-topbar {
          position: sticky;
          top: 0;
          z-index: 10;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid #e1edf8;
          padding: 14px clamp(16px, 5vw, 56px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .cust-brand {
          font-size: 22px;
          font-weight: 850;
          letter-spacing: -0.6px;
          color: #103765;
          white-space: nowrap;
        }

        .cust-brand span {
          color: #edae16;
          font-size: 14px;
          letter-spacing: 0.4px;
        }

        .cust-topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .cust-user-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px 6px 6px;
          border-radius: 999px;
          background: #f4f9fe;
          border: 1px solid #e1edf8;
          min-width: 0;
        }

        .cust-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #103765;
          color: #edae16;
          font-weight: 700;
          font-size: 13px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .cust-user-name {
          font-size: 13.5px;
          font-weight: 600;
          color: #103765;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 160px;
        }

        .cust-logout-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 0;
          border-radius: 999px;
          background: #103765;
          color: #ffffff;
          font-size: 13px;
          font-weight: 650;
          padding: 9px 18px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }

        .cust-logout-btn:hover {
          background: #edae16;
          color: #103765;
          transform: translateY(-1px);
        }

        .cust-main {
          flex: 1 0 auto;
          width: min(920px, calc(100% - 32px));
          margin: 0 auto;
          padding: 36px 0 56px;
        }

        .cust-hero {
          background: linear-gradient(125deg, #0d2f58 0%, #103765 65%, #174d83 100%);
          color: #ffffff;
          border-radius: 18px;
          padding: 30px 32px;
          margin-bottom: 24px;
          box-shadow: 0 14px 30px rgba(16, 55, 101, 0.16);
          position: relative;
          overflow: hidden;
        }

        .cust-hero::after {
          content: "";
          position: absolute;
          right: -50px;
          top: -70px;
          width: 210px;
          height: 210px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(237, 174, 22, 0.28), transparent 70%);
          pointer-events: none;
        }

        .cust-eyebrow {
          display: inline-block;
          margin: 0 0 8px;
          color: #edae16;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .cust-hero h1 {
          margin: 0 0 8px;
          font-size: clamp(24px, 4vw, 32px);
          font-weight: 800;
          line-height: 1.2;
        }

        .cust-hero p {
          margin: 0;
          color: #dbe7f5;
          font-size: 15px;
        }

        .cust-card {
          background: #ffffff;
          border: 1px solid #e1edf8;
          border-radius: 18px;
          padding: 28px 30px;
          box-shadow: 0 10px 26px rgba(16, 55, 101, 0.06);
        }

        .cust-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 16px;
          margin-bottom: 22px;
          border-bottom: 1px solid #e8f0f9;
        }

        .cust-card-header h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 750;
          color: #103765;
        }

        .cust-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          background: #ecf7f0;
          color: #146c43;
          border: 1px solid #c3e6cf;
        }

        .cust-status-pill.inactive {
          background: #fef2f2;
          color: #b91c1c;
          border-color: #fecaca;
        }

        .cust-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .cust-field {
          background: #f4f9fe;
          border: 1px solid #e1edf8;
          border-radius: 12px;
          padding: 14px 16px;
        }

        .cust-field.full-width {
          grid-column: 1 / -1;
        }

        .cust-field-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          font-weight: 700;
          color: #52647a;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          margin-bottom: 6px;
        }

        .cust-field-label i {
          color: #d99b08;
          font-size: 14px;
        }

        .cust-field-value {
          font-size: 15px;
          font-weight: 600;
          color: #103765;
          word-break: break-word;
          line-height: 1.5;
        }

        .cust-state {
          text-align: center;
          padding: 36px 20px;
          color: #52647a;
        }

        .cust-state-icon {
          width: 56px;
          height: 56px;
          margin: 0 auto 14px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #f4f9fe;
          color: #103765;
          font-size: 24px;
        }

        .cust-state-icon.error {
          background: #fef2f2;
          color: #dc2626;
        }

        .cust-state h3 {
          margin: 0 0 6px;
          color: #103765;
          font-size: 18px;
          font-weight: 700;
        }

        .cust-state p {
          margin: 0 0 18px;
          font-size: 14.5px;
        }

        .cust-retry-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 0;
          border-radius: 999px;
          background: #edae16;
          color: #103765;
          font-size: 13.5px;
          font-weight: 750;
          padding: 10px 20px;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .cust-retry-btn:hover {
          background: #103765;
          color: #ffffff;
          transform: translateY(-1px);
        }

        .cust-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .cust-edit-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #103765;
          border-radius: 999px;
          background: #ffffff;
          color: #103765;
          font-size: 13px;
          font-weight: 650;
          padding: 7px 15px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .cust-edit-btn:hover {
          background: #103765;
          color: #ffffff;
        }

        .cust-feedback {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          margin-bottom: 18px;
        }

        .cust-feedback.success {
          background: #ecf7f0;
          border: 1px solid #c3e6cf;
          color: #146c43;
        }

        .cust-feedback.error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .cust-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 9px;
          border: 1px solid #c7d9ec;
          background: #ffffff;
          color: #103765;
          font-size: 14.5px;
          font-weight: 600;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .cust-input:focus {
          border-color: #103765;
          box-shadow: 0 0 0 3px rgba(16, 55, 101, 0.12);
        }

        .cust-form-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .cust-cancel-btn {
          border: 1px solid #c7d9ec;
          border-radius: 999px;
          background: #ffffff;
          color: #52647a;
          font-size: 13.5px;
          font-weight: 650;
          padding: 9px 20px;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .cust-cancel-btn:hover {
          background: #f4f9fe;
          color: #103765;
        }

        .cust-save-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 0;
          border-radius: 999px;
          background: #edae16;
          color: #103765;
          font-size: 13.5px;
          font-weight: 750;
          padding: 9px 22px;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .cust-save-btn:hover:not(:disabled) {
          background: #103765;
          color: #ffffff;
        }

        .cust-save-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .cust-footer {
          text-align: center;
          padding: 16px;
          color: #52647a;
          font-size: 12.5px;
          border-top: 1px solid #e1edf8;
          background: #ffffff;
        }

        @media (max-width: 640px) {
          .cust-user-chip {
            display: none;
          }

          .cust-hero {
            padding: 24px 20px;
          }

          .cust-card {
            padding: 22px 18px;
          }

          .cust-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* SIMPLE TOP BAR */}
      <header className="cust-topbar">
        <div className="cust-brand">
          TRAKER <span>CRM</span>
        </div>

        <div className="cust-topbar-right">
          <div className="cust-user-chip">
            <div className="cust-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span className="cust-user-name">{displayName}</span>
          </div>

          <button
            type="button"
            className="cust-logout-btn"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="cust-main">
        <section className="cust-hero">
          <p className="cust-eyebrow">Customer Portal</p>
          <h1>Welcome, {displayName}</h1>
          <p>View your account details saved with Traker CRM below.</p>
        </section>

        <section className="cust-card">
          <div className="cust-card-header">
            <h2>My Details</h2>
            {!loading && !error && customer && (
              <div className="cust-header-actions">
                {customer.status && (
                  <span
                    className={`cust-status-pill ${
                      String(customer.status).toLowerCase() === "inactive"
                        ? "inactive"
                        : ""
                    }`}
                  >
                    <i className="bi bi-circle-fill" style={{ fontSize: 8 }}></i>
                    {customer.status}
                  </span>
                )}

                {!isEditing && (
                  <button
                    type="button"
                    className="cust-edit-btn"
                    onClick={openEditProfile}
                  >
                    <i className="bi bi-pencil-square"></i>
                    Edit Profile
                  </button>
                )}
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`cust-feedback ${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              <i
                className={`bi ${
                  feedback.type === "success"
                    ? "bi-check-circle-fill"
                    : "bi-exclamation-circle-fill"
                }`}
              ></i>
              <span>{feedback.text}</span>
            </div>
          )}

          {loading ? (
            <div className="cust-state">
              <div className="cust-state-icon">
                <i className="bi bi-arrow-repeat"></i>
              </div>
              <h3>Loading your details...</h3>
              <p>Please wait a moment.</p>
            </div>
          ) : error ? (
            <div className="cust-state" role="alert">
              <div className="cust-state-icon error">
                <i className="bi bi-exclamation-circle"></i>
              </div>
              <h3>{error}</h3>
              <p>Please check your connection and try again.</p>
              <button
                type="button"
                className="cust-retry-btn"
                onClick={fetchMyProfile}
              >
                <i className="bi bi-arrow-clockwise"></i>
                Retry
              </button>
            </div>
          ) : notFound || profileFields.length === 0 ? (
            <div className="cust-state">
              <div className="cust-state-icon">
                <i className="bi bi-person-lines-fill"></i>
              </div>
              <h3>No details found yet</h3>
              <p>Your profile details have not been added yet.</p>
            </div>
          ) : isEditing ? (
            <form onSubmit={handleSaveProfile} noValidate>
              <div className="cust-grid">
                <div className="cust-field">
                  <label className="cust-field-label" htmlFor="cust-edit-name">
                    <i className="bi bi-person"></i>
                    <span>Full Name</span>
                  </label>
                  <input
                    id="cust-edit-name"
                    className="cust-input"
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="cust-field">
                  <label className="cust-field-label" htmlFor="cust-edit-email">
                    <i className="bi bi-envelope"></i>
                    <span>Email Address</span>
                  </label>
                  <input
                    id="cust-edit-email"
                    className="cust-input"
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="cust-field">
                  <label className="cust-field-label" htmlFor="cust-edit-phone">
                    <i className="bi bi-telephone"></i>
                    <span>Phone Number</span>
                  </label>
                  <input
                    id="cust-edit-phone"
                    className="cust-input"
                    type="tel"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                    maxLength={20}
                    required
                  />
                </div>
              </div>

              <div className="cust-form-actions">
                <button
                  type="button"
                  className="cust-cancel-btn"
                  onClick={cancelEditProfile}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cust-save-btn"
                  disabled={saving}
                >
                  <i className="bi bi-check2"></i>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="cust-grid">
              {profileFields.map((field) => (
                <div
                  key={field.label}
                  className={`cust-field ${
                    field.fullWidth ? "full-width" : ""
                  }`}
                >
                  <div className="cust-field-label">
                    <i className={`bi ${field.icon}`}></i>
                    <span>{field.label}</span>
                  </div>
                  <div className="cust-field-value">{field.value}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="cust-footer">
        © {new Date().getFullYear()} Traker CRM. All Rights Reserved.
      </footer>
    </div>
  );
}

/* old styles kept for reference
const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    fontFamily: "Arial, sans-serif",
    color: "#243047",
  },
  header: {
    background: "#ffffff",
    padding: "18px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
  },
  logo: {
    margin: 0,
    color: "#174ea6",
  },
  subtitle: {
    margin: "5px 0 0",
    color: "#64748b",
  },
  logout: {
    background: "#174ea6",
    color: "#ffffff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  container: {
    padding: "30px 5%",
  },
  welcomeText: {
    color: "#64748b",
    marginBottom: "25px",
  },
  card: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    maxWidth: "700px",
  },
  details: {
    lineHeight: "2",
  },
  error: {
    color: "#dc2626",
  },
};
*/

export default CustomerDashboard;
