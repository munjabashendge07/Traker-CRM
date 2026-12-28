import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarClock,
  LogOut,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ArrowUpRight,
  RefreshCw,
  Inbox,
  Clock,
  CheckCircle2,
  UserPlus,
} from "lucide-react";
import API from "../services/api";
import "./EmployeeDashboard.css";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [followups, setFollowups] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || user.Name || "Employee";
  const userRole = user.role || user.Role || "employee";

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [leadResponse, customerResponse, followupResponse] =
        await Promise.all([
          API.get("/leads"),
          API.get("/customers/my-assigned"),
          API.get("/followups"),
        ]);

      setLeads(leadResponse.data.leads || []);
      setCustomers(customerResponse.data.customers || []);
      setFollowups(followupResponse.data.followups || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect with server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    const dateString = String(dateValue).split("T")[0];
    const parts = dateString.split("-");

    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return dateString;
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "New":
        return "emp-status-new";
      case "Follow-up":
      case "Pending":
        return "emp-status-followup";
      case "Interested":
        return "emp-status-interested";
      case "Converted":
      case "Completed":
      case "Active":
        return "emp-status-converted";
      case "Lost":
      case "Inactive":
        return "emp-status-lost";
      default:
        return "emp-status-default";
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const todayDate = new Date().toLocaleDateString("en-CA");

  const todayFollowups = followups.filter((item) => {
    if (!item.followupDate) return false;

    const date = String(item.followupDate).split("T")[0];
    return date === todayDate;
  });

  const menuGroups = [
    {
      title: "WORKSPACE",
      items: [
        {
          name: "Dashboard",
          icon: LayoutDashboard,
          path: "/employee/dashboard",
        },
        {
          name: "Lead Management",
          icon: Users,
          path: "/leads",
        },
        {
          name: "Customers",
          icon: UserCheck,
          path: "/customers",
        },
        {
          name: "Follow-ups",
          icon: CalendarClock,
          path: "/followups",
        },
      ],
    },
  ];

  const summaryStats = [
    {
      title: "Assigned Leads",
      value: leads.length,
      icon: Users,
      color: "#6366f1",
      bg: "#eef2ff",
      description: "Your assigned leads",
      path: "/leads",
    },
    {
      title: "Assigned Customers",
      value: customers.length,
      icon: UserCheck,
      color: "#10b981",
      bg: "#d1fae5",
      description: "Your customer records",
      path: "/customers",
    },
    {
      title: "Assigned Follow-ups",
      value: followups.length,
      icon: CalendarClock,
      color: "#f59e0b",
      bg: "#fef3c7",
      description: "Your follow-up tasks",
      path: "/followups",
    },
  ];

  const quickActions = [
    {
      title: "My Leads",
      description: "View assigned leads",
      icon: Users,
      color: "#6366f1",
      path: "/leads",
    },
    {
      title: "My Customers",
      description: "View assigned customers",
      icon: UserCheck,
      color: "#10b981",
      path: "/customers",
    },
    {
      title: "My Follow-ups",
      description: "View follow-up schedule",
      icon: CalendarClock,
      color: "#f59e0b",
      path: "/followups",
    },
  ];

  const renderTable = (columns, rows, emptyMessage, renderRow) => (
    <div className="emp-table-scroll">
      <table className="emp-data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="emp-empty-state">
                  Loading data...
                </div>
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="emp-empty-state">
                  <Inbox size={27} />
                  <div>{emptyMessage}</div>
                </div>
              </td>
            </tr>
          ) : (
            rows.map(renderRow)
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="emp-dashboard">
      {mobileMenuOpen && (
        <div
          className="emp-mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`emp-sidebar ${
          sidebarOpen ? "" : "collapsed"
        } ${mobileMenuOpen ? "mobile-open" : ""}`}
      >
        <div className="emp-brand">
          <div className="emp-logo">T</div>
          <div className="emp-brand-name">
            Traker <span>CRM</span>
          </div>
        </div>

        <div className="emp-sidebar-content">
          {menuGroups.map((group) => (
            <div className="emp-menu-group" key={group.title}>
              <div className="emp-menu-title">{group.title}</div>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;

                return (
                  <button
                    key={item.path}
                    className={`emp-menu-item ${
                      active ? "active" : ""
                    }`}
                    onClick={() => handleNavigation(item.path)}
                    title={!sidebarOpen ? item.name : ""}
                  >
                    <Icon size={18} />
                    <span className="emp-menu-label">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="emp-sidebar-bottom">
          <div className="emp-sidebar-user">
            <div className="emp-user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="emp-sidebar-user-details">
              <strong>{userName}</strong>
              <span>{userRole}</span>
            </div>
          </div>

          <button
            className="emp-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span className="emp-logout-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="emp-dashboard-main">
        {/* TOP HEADER */}
        <header className="emp-dashboard-header">
          <div className="emp-header-left">
            <button
              className="emp-icon-button emp-mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={19} />
            </button>

            <button
              className="emp-icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle Sidebar"
            >
              {sidebarOpen ? (
                <PanelLeftClose size={18} />
              ) : (
                <PanelLeftOpen size={18} />
              )}
            </button>

            <div>
              <div className="emp-header-title">Dashboard</div>
              <div className="emp-header-subtitle">
                Traker CRM / Employee Overview
              </div>
            </div>
          </div>

          <div className="emp-header-right">
            <div className="emp-notification-wrapper">
              <button
                className="emp-icon-button"
                onClick={() =>
                  setNotificationsOpen(!notificationsOpen)
                }
              >
                <Bell size={18} />
                <span className="emp-notification-dot" />
              </button>

              {notificationsOpen && (
                <div className="emp-notification-menu">
                  <strong>Notifications</strong>
                  <p>No new notifications available.</p>
                </div>
              )}
            </div>

            <div className="emp-header-user">
              <div className="emp-header-user-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div className="emp-header-user-info">
                <strong>{userName}</strong>
                <span>{userRole}</span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="emp-dashboard-content">
          <div className="emp-welcome-section">
            <div>
              <h2>Welcome back, {userName}!</h2>
              <p>
                Here's your assigned work and daily CRM overview.
              </p>
            </div>

            <div className="emp-date-chip">
              <CalendarClock size={15} />
              {today}
            </div>
          </div>

          {error && (
            <div className="emp-error-message">
              <span>{error}</span>

              <button
                className="emp-retry-button"
                onClick={fetchDashboardData}
              >
                <RefreshCw size={13} />
                Retry
              </button>
            </div>
          )}

          {/* SUMMARY CARDS */}
          <div className="emp-stats-grid">
            {summaryStats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="emp-stat-card"
                  key={stat.title}
                  onClick={() => navigate(stat.path)}
                >
                  <div className="emp-stat-top">
                    <div
                      className="emp-stat-icon"
                      style={{
                        color: stat.color,
                        background: stat.bg,
                      }}
                    >
                      <Icon size={20} />
                    </div>

                    <ArrowUpRight size={17} color="#cbd5e1" />
                  </div>

                  <div className="emp-stat-number">
                    {loading ? "..." : stat.value}
                  </div>

                  <div className="emp-stat-title">
                    {stat.title}
                  </div>

                  <div className="emp-stat-description">
                    {stat.description}
                  </div>
                </div>
              );
            })}
          </div>

          {/* QUICK ACTIONS */}
          <div className="emp-section-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Quick access to your assigned work</p>
            </div>
          </div>

          <div className="emp-quick-actions-grid">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  className="emp-quick-action"
                  key={action.title}
                  onClick={() => navigate(action.path)}
                >
                  <div
                    className="emp-quick-action-icon"
                    style={{
                      background: `${action.color}15`,
                      color: action.color,
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <strong>{action.title}</strong>
                  <span>{action.description}</span>
                </button>
              );
            })}
          </div>

          {/* TODAY FOLLOWUPS */}
          <div className="emp-dashboard-panel emp-today-panel">
            <div className="emp-section-heading">
              <div>
                <h3>Today's Follow-ups</h3>
                <p>Your follow-ups scheduled for today</p>
              </div>

              <button
                className="emp-view-all-button"
                onClick={() => navigate("/followups")}
              >
                View All
              </button>
            </div>

            {loading ? (
              <div className="emp-empty-state">Loading follow-ups...</div>
            ) : todayFollowups.length === 0 ? (
              <div className="emp-empty-state">
                <Clock size={27} />
                <div>No follow-ups scheduled for today</div>
              </div>
            ) : (
              todayFollowups.map((item) => (
                <div className="emp-followup-item" key={item.id}>
                  <div className="emp-followup-icon">
                    <CalendarClock size={17} />
                  </div>

                  <div className="emp-followup-details">
                    <strong>
                      {item.customerName || item.leadName || "Follow-up"}
                    </strong>
                    <span>
                      {item.followupType || "Call"} ·{" "}
                      {formatDate(item.followupDate)}
                    </span>
                  </div>

                  <span className="emp-followup-time">
                    {item.followupTime || "Time not set"}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* LEADS TABLE */}
          <div className="emp-table-panel">
            <div className="emp-table-header">
              <div>
                <h3>My Assigned Leads</h3>
                <p>Leads assigned to your account</p>
              </div>

              <button
                className="emp-view-all-button"
                onClick={() => navigate("/leads")}
              >
                View All Leads
              </button>
            </div>

            {renderTable(
              ["ID", "Lead Name", "Email", "Phone", "Company", "Status"],
              leads,
              "No leads assigned yet",
              (lead) => (
                <tr key={lead.id}>
                  <td>#{lead.id}</td>
                  <td>
                    <span className="emp-lead-name">
                      {lead.name || "-"}
                    </span>
                  </td>
                  <td>{lead.email || "-"}</td>
                  <td>{lead.phone || "-"}</td>
                  <td>{lead.company || "-"}</td>
                  <td>
                    <span
                      className={`emp-status-badge ${getStatusClass(
                        lead.status
                      )}`}
                    >
                      {lead.status || "New"}
                    </span>
                  </td>
                </tr>
              )
            )}
          </div>

          {/* CUSTOMERS TABLE */}
          <div className="emp-table-panel">
            <div className="emp-table-header">
              <div>
                <h3>My Assigned Customers</h3>
                <p>Customers assigned to your account</p>
              </div>

              <button
                className="emp-view-all-button"
                onClick={() => navigate("/customers")}
              >
                View All Customers
              </button>
            </div>

            {renderTable(
              ["ID", "Customer Name", "Email", "Phone", "Company", "Status"],
              customers,
              "No customers assigned yet",
              (customer) => (
                <tr key={customer.id}>
                  <td>#{customer.id}</td>
                  <td>
                    <span className="emp-lead-name">
                      {customer.name || "-"}
                    </span>
                  </td>
                  <td>{customer.email || "-"}</td>
                  <td>{customer.phone || "-"}</td>
                  <td>{customer.company || "-"}</td>
                  <td>
                    <span
                      className={`emp-status-badge ${getStatusClass(
                        customer.status
                      )}`}
                    >
                      {customer.status || "-"}
                    </span>
                  </td>
                </tr>
              )
            )}
          </div>

          {/* FOLLOWUPS TABLE */}
          <div className="emp-table-panel">
            <div className="emp-table-header">
              <div>
                <h3>My Assigned Follow-ups</h3>
                <p>Follow-up tasks assigned to you</p>
              </div>

              <button
                className="emp-view-all-button"
                onClick={() => navigate("/followups")}
              >
                View All Follow-ups
              </button>
            </div>

            {renderTable(
              ["ID", "Customer / Lead", "Type", "Date", "Time", "Status"],
              followups,
              "No follow-ups assigned yet",
              (item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>
                    <span className="emp-lead-name">
                      {item.customerName || item.leadName || "-"}
                    </span>
                  </td>
                  <td>{item.followupType || "-"}</td>
                  <td>{formatDate(item.followupDate)}</td>
                  <td>{item.followupTime || "-"}</td>
                  <td>
                    <span
                      className={`emp-status-badge ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status || "-"}
                    </span>
                  </td>
                </tr>
              )
            )}
          </div>

          <div className="emp-dashboard-footer">
            Traker CRM · Employee Dashboard
          </div>
        </div>
      </main>
    </div>
  );
}

export default EmployeeDashboard;