import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [theme, setTheme] = useState(
    localStorage.getItem("tk-theme") || "light"
  );

  useEffect(() => {
    localStorage.setItem("tk-theme", theme);
  }, [theme]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || user.Name || "Admin";
  const role = (user.role || user.Role || "").toLowerCase();
  const isAdmin = role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  /* old menuGroups kept for reference
  const menuGroups = [
    {
      title: "Sales",
      items: [
        { name: "Dashboard", icon: "bi-grid", path: "/dashboard" },
        { name: "Lead Management", icon: "bi-people", path: "/leads" },
        { name: "Customers", icon: "bi-person-check", path: "/customers" },
        { name: "Follow-ups", icon: "bi-calendar-check", path: "/followups" },
      ],
    },
    {
      title: "Team and Insights",
      items: [
        { name: "Employees", icon: "bi-person-badge", path: "/employees" },
        { name: "Reports", icon: "bi-bar-chart", path: "/reports" },
      ],
    },
  ];
  */

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : "/employee/dashboard";

  const menuGroups = [
    {
      title: "Sales",
      items: [
        { name: "Dashboard", icon: "bi-grid", path: dashboardPath },
        { name: "Lead Management", icon: "bi-people", path: "/leads" },
        { name: "Customers", icon: "bi-person-check", path: "/customers" },
        { name: "Follow-ups", icon: "bi-calendar-check", path: "/followups" },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Team and Insights",
            items: [
              { name: "Employees", icon: "bi-person-badge", path: "/employees" },
              { name: "Reports", icon: "bi-bar-chart", path: "/reports" },
            ],
          },
          {
            title: "Team and Support",
            items: [
              { name: "Configuration", icon: "bi-gear", path: "/configuration" },
              { name: "Queries", icon: "bi-chat-dots", path: "/queries" },
            ],
          },
        ]
      : []),
  ];

  const css = `
    .tk-root {
      --bg: #F2F5FA;
      --card: #ffffff;
      --line: #e2e8f1;
      --text: #1b2438;
      --muted: #66738a;
      --hover: #e6ebf4;
      --accent: #1b2438;
      --accent-soft: #e6ebf4;
      background: var(--bg);
      color: var(--text);
      font-family: "Segoe UI", system-ui, sans-serif;
    }

    .tk-root[data-theme="dark"] {
      --bg: #0f1626;
      --card: #172036;
      --line: #26314d;
      --text: #e8edf7;
      --muted: #92a0ba;
      --hover: #1e2a45;
      --accent: #ffffff;
      --accent-soft: #26314d;
    }

    .tk-root .text-muted {
      color: var(--muted) !important;
    }

    .tk-side {
      display: flex;
      flex-direction: column;
      padding: 0 12px 12px;
      background: var(--bg);
      border-right: 1px solid var(--line);
      transition: width .25s ease;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }

    .tk-brand {
      display: flex;
      align-items: center;
      height: 72px;
      margin: 0 -12px 6px;
      padding: 0 24px;
      border-bottom: 1px solid var(--line);
    }

    .tk-brand.mini {
      justify-content: center;
      padding: 0;
    }

    .tk-name {
      color: var(--accent);
      font-weight: 800;
      font-size: 19px;
      white-space: nowrap;
    }

    .tk-group {
      margin: 18px 8px 6px;
      font-size: 12px;
      font-weight: 700;
      color: var(--muted);
    }

    .tk-divider {
      height: 1px;
      background: var(--line);
      margin: 14px 8px;
    }

    .tk-item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      border: 0;
      background: none;
      color: var(--muted);
      padding: 11px 12px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 3px;
      white-space: nowrap;
      text-align: left;
      transition: .15s;
    }

    .tk-item:hover {
      background: var(--hover);
      color: var(--text);
    }

    .tk-item.active {
      background: #bfe4ff;
      color: #111;
      font-weight: 700;
    }

    .tk-item.mini {
      justify-content: center;
      padding: 12px 0;
    }

    .tk-logout {
      color: #c2412d;
    }

    .tk-logout:hover {
      background: rgba(220,70,50,.12);
      color: #c2412d;
    }

    .tk-top {
      background: var(--card);
      border-bottom: 1px solid var(--line);
      height: 72px;
      padding: 0 24px;
      position: sticky;
      top: 0;
      z-index: 5;
    }

    .tk-sq {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--text);
      display: grid;
      place-items: center;
    }

    .tk-sq:hover {
      background: var(--hover);
    }

    .tk-pill-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 40px;
      padding: 0 14px;
      border-radius: 99px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
    }

    .tk-me {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 12px 4px 4px;
      border: 1px solid var(--line);
      border-radius: 99px;
    }

    .tk-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--accent);
      color: var(--card);
      display: grid;
      place-items: center;
      font-weight: 700;
    }

    .tk-role {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 99px;
      background: var(--accent-soft);
      color: var(--accent);
    }

    .tk-root .form-control,
    .tk-root .form-select {
      background-color: var(--card);
      color: var(--text);
      border-color: var(--line);
    }

    .tk-root .form-control::placeholder {
      color: var(--muted);
    }

    .tk-root .form-label {
      font-weight: 600;
      font-size: 13px;
    }

    @media (max-width: 768px) {
      .tk-hide-sm {
        display: none !important;
      }
      .tk-side {
        padding-left: 6px;
        padding-right: 6px;
      }
      .tk-top {
        padding: 0 12px;
      }
      .tk-main-content {
        padding: 16px !important;
      }
    }
  `;

  return (
    <div className="tk-root d-flex min-vh-100" data-theme={theme}>
      <style>{css}</style>

      {/* Sidebar */}
      <aside
        className="tk-side"
        style={{ width: isCollapsed ? "84px" : "256px" }}
      >
        <div className={`tk-brand ${isCollapsed ? "mini" : ""}`}>
          <span className="tk-name">Traker CRM</span>
        </div>

        <nav>
          {menuGroups.map((group, index) => (
            <div key={group.title}>
              {isCollapsed ? (
                index > 0 && <div className="tk-divider" />
              ) : (
                <p className="tk-group">{group.title}</p>
              )}

              {group.items.map((item) => (
                <button
                  key={item.path}
                  className={`tk-item ${
                    location.pathname === item.path ? "active" : ""
                  } ${isCollapsed ? "mini" : ""}`}
                  title={item.name}
                  onClick={() => navigate(item.path)}
                >
                  <i className={`bi ${item.icon} fs-5`}></i>
                  {!isCollapsed && <span>{item.name}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="tk-divider" />

          <button
            className={`tk-item tk-logout ${
              isCollapsed ? "mini" : ""
            }`}
            title="Logout"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-left fs-5"></i>
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow-1" style={{ minWidth: 0 }}>
        <nav className="tk-top d-flex align-items-center gap-3">
          <button
            className="tk-sq"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title="Toggle Sidebar"
          >
            <i className="bi bi-layout-sidebar-inset"></i>
          </button>

          <div className="lh-sm">
            <small className="text-muted fw-semibold">
              Welcome back
            </small>
            <div className="fw-bold">{userName}</div>
          </div>

          <div className="ms-auto d-flex align-items-center gap-3">
            <button
              className="tk-pill-btn"
              onClick={() =>
                setTheme(theme === "light" ? "dark" : "light")
              }
            >
              <i
                className={`bi ${
                  theme === "light" ? "bi-moon" : "bi-sun"
                }`}
              ></i>
              <span className="tk-hide-sm">
                {theme === "light" ? "Dark" : "Light"}
              </span>
            </button>

            <button className="tk-sq" aria-label="Notifications">
              <i className="bi bi-bell"></i>
            </button>

            <div className="tk-me">
              <div className="tk-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="tk-role">
                {user.role || user.Role || "admin"}
              </span>
            </div>
          </div>
        </nav>

        <div className="tk-main-content p-4">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;