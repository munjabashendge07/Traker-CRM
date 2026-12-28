import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CheckCircle2,
  Clock,
  UserCheck,
  Briefcase,
  CalendarClock,
  BarChart3,
  LogOut,
  Bell,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Activity,
  ArrowUpRight,
  Layers,
  Inbox,
  RefreshCw,
  Settings,
  MessageSquare,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [chartRange, setChartRange] = useState("7D");

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || "User";
  const userRole = user.role || "employee";

  // Fetch leads from backend and MySQL
  const fetchLeads = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/leads",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setLeads(data);
      } else if (Array.isArray(data.leads)) {
        setLeads(data.leads);
      } else {
        setLeads([]);
      }
    } catch (err) {
      console.error("Fetch leads error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to connect with server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Lead calculations
  const totalLeads = leads.length;

  const newLeads = leads.filter(
    (lead) => lead.status === "New"
  ).length;

  const followupLeads = leads.filter(
    (lead) => lead.status === "Follow-up"
  ).length;

  const interestedLeads = leads.filter(
    (lead) => lead.status === "Interested"
  ).length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const lostLeads = leads.filter(
    (lead) => lead.status === "Lost"
  ).length;

  const conversionRate = totalLeads
    ? Math.round((convertedLeads / totalLeads) * 100)
    : 0;

  // Summary cards
  const summaryStats = [
    {
      title: "Total Leads",
      value: totalLeads,
      icon: Users,
      color: "#6366f1",
      bg: "#eef2ff",
      description: "Total leads in CRM",
      path: "/leads",
    },
    {
      title: "New Leads",
      value: newLeads,
      icon: UserPlus,
      color: "#0ea5e9",
      bg: "#e0f2fe",
      description: "Recently added leads",
      path: "/leads",
    },
    {
      title: "Converted Leads",
      value: convertedLeads,
      icon: CheckCircle2,
      color: "#10b981",
      bg: "#d1fae5",
      description: "Successfully converted",
      path: "/leads",
    },
    {
      title: "Pending Follow-ups",
      value: followupLeads,
      icon: Clock,
      color: "#f59e0b",
      bg: "#fef3c7",
      description: "Follow-up required",
      path: "/followups",
    },
    {
      title: "Customers",
      value: 0,
      icon: UserCheck,
      color: "#8b5cf6",
      bg: "#ede9fe",
      description: "Customer records",
      path: "/customers",
    },
    {
      title: "Employees",
      value: 0,
      icon: Briefcase,
      color: "#ec4899",
      bg: "#fce7f3",
      description: "Registered employees",
      path: "/employees",
    },
  ];

  // Status overview
  const statusData = [
    {
      name: "New",
      count: newLeads,
      color: "#3b82f6",
    },
    {
      name: "Follow-up",
      count: followupLeads,
      color: "#f59e0b",
    },
    {
      name: "Interested",
      count: interestedLeads,
      color: "#8b5cf6",
    },
    {
      name: "Converted",
      count: convertedLeads,
      color: "#10b981",
    },
    {
      name: "Lost",
      count: lostLeads,
      color: "#ef4444",
    },
  ];

  // Sidebar menu
  const menuGroups = [
    {
      title: "WORKSPACE",
      items: [
        {
          name: "Dashboard",
          icon: LayoutDashboard,
          path: "/dashboard",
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
    {
      title: "ORGANIZATION",
      items: [
        {
          name: "Employees",
          icon: Briefcase,
          path: "/employees",
        },
        {
          name: "Reports",
          icon: BarChart3,
          path: "/reports",
        },
      ],
    },
    {
      title: "TEAM & SUPPORT",
      items: [
        {
          name: "Configuration",
          icon: Settings,
          path: "/configuration",
        },
        {
          name: "Queries",
          icon: MessageSquare,
          path: "/queries",
        },
      ],
    },
  ];

  // Quick actions
  const quickActions = [
    {
      title: "Open Leads",
      description: "View all leads",
      icon: Users,
      color: "#6366f1",
      path: "/leads",
    },
    {
      title: "Add New Lead",
      description: "Create new lead",
      icon: Plus,
      color: "#0ea5e9",
      path: "/leads",
    },
    {
      title: "Customers",
      description: "Manage customers",
      icon: UserCheck,
      color: "#10b981",
      path: "/customers",
    },
    {
      title: "Follow-ups",
      description: "Manage follow-ups",
      icon: CalendarClock,
      color: "#f59e0b",
      path: "/followups",
    },
    {
      title: "Employees",
      description: "Manage employees",
      icon: Briefcase,
      color: "#ec4899",
      path: "/employees",
    },
    {
      title: "Reports",
      description: "View reports",
      icon: BarChart3,
      color: "#8b5cf6",
      path: "/reports",
    },
  ];

  const recentLeads = [...leads]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN");
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "New":
        return "status-new";
      case "Follow-up":
        return "status-followup";
      case "Interested":
        return "status-interested";
      case "Converted":
        return "status-converted";
      case "Lost":
        return "status-lost";
      default:
        return "status-new";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="crm-dashboard">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .crm-dashboard {
          min-height: 100vh;
          display: flex;
          background: #f7f8fc;
          color: #1e293b;
          font-family: Inter, Arial, sans-serif;
        }

        .crm-sidebar {
          width: 255px;
          min-width: 255px;
          background: #fff;
          border-right: 1px solid #e8eaf0;
          display: flex;
          flex-direction: column;
          transition: all .25s ease;
          z-index: 20;
        }

        .crm-sidebar.collapsed {
          width: 78px;
          min-width: 78px;
        }

        .crm-brand {
          height: 75px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 20px;
          border-bottom: 1px solid #f0f1f5;
          overflow: hidden;
        }

        .crm-logo {
          width: 39px;
          height: 39px;
          min-width: 39px;
          border-radius: 12px;
          background: linear-gradient(135deg,#4f46e5,#818cf8);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          font-weight: 800;
        }

        .crm-brand-name {
          font-size: 19px;
          font-weight: 800;
          color: #202944;
          white-space: nowrap;
        }

        .crm-brand-name span {
          color: #6366f1;
        }

        .crm-sidebar.collapsed .crm-brand {
          justify-content: center;
          padding: 0;
        }

        .crm-sidebar.collapsed .crm-brand-name,
        .crm-sidebar.collapsed .menu-title,
        .crm-sidebar.collapsed .menu-label,
        .crm-sidebar.collapsed .sidebar-user-details,
        .crm-sidebar.collapsed .logout-label {
          display: none;
        }

        .crm-sidebar-content {
          flex: 1;
          padding: 23px 13px;
          overflow-y: auto;
        }

        .menu-group {
          margin-bottom: 28px;
        }

        .menu-title {
          color: #a0a7b6;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          padding: 0 12px;
          margin-bottom: 12px;
        }

        .menu-item {
          width: 100%;
          border: none;
          background: transparent;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 12px;
          border-radius: 9px;
          margin-bottom: 5px;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: .2s;
        }

        .menu-item:hover {
          background: #f5f5ff;
          color: #4f46e5;
        }

        .menu-item.active {
          background: #eef2ff;
          color: #4f46e5;
        }

        .crm-sidebar.collapsed .menu-item {
          justify-content: center;
          padding: 13px 0;
        }

        .sidebar-bottom {
          border-top: 1px solid #f0f1f5;
          padding: 17px 13px;
        }

        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 8px;
          overflow: hidden;
        }

        .user-avatar {
          width: 37px;
          height: 37px;
          min-width: 37px;
          background: #eef2ff;
          color: #4f46e5;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 14px;
        }

        .sidebar-user-details {
          min-width: 0;
        }

        .sidebar-user-details strong {
          display: block;
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-user-details span {
          display: block;
          font-size: 10px;
          color: #94a3b8;
          text-transform: capitalize;
          margin-top: 3px;
        }

        .logout-button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          border: none;
          background: transparent;
          padding: 12px;
          color: #ef4444;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          border-radius: 8px;
        }

        .logout-button:hover {
          background: #fef2f2;
        }

        .crm-sidebar.collapsed .logout-button {
          justify-content: center;
        }

        .dashboard-main {
          flex: 1;
          min-width: 0;
        }

        .dashboard-header {
          height: 75px;
          background: white;
          border-bottom: 1px solid #e8eaf0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          gap: 15px;
        }

        .header-left,
        .header-right {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .header-title {
          font-size: 19px;
          font-weight: 800;
          color: #202944;
        }

        .header-date {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .icon-button {
          width: 37px;
          height: 37px;
          border: 1px solid #e8eaf0;
          background: white;
          border-radius: 9px;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
        }

        .icon-button:hover {
          background: #f5f5ff;
          color: #4f46e5;
        }

        .notification-dot {
          width: 7px;
          height: 7px;
          background: #ef4444;
          border-radius: 50%;
          position: absolute;
          top: 7px;
          right: 7px;
        }

        .header-user {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .header-user-avatar {
          width: 35px;
          height: 35px;
          background: #eef2ff;
          color: #4f46e5;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .header-user-info strong {
          display: block;
          font-size: 12px;
        }

        .header-user-info span {
          font-size: 10px;
          color: #94a3b8;
          text-transform: capitalize;
        }

        .dashboard-content {
          padding: 27px 28px 40px;
          max-width: 1600px;
          margin: auto;
        }

        .welcome-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 23px;
        }

        .welcome-section h2 {
          font-size: 22px;
          margin: 0;
          color: #202944;
          font-weight: 800;
        }

        .welcome-section p {
          font-size: 12px;
          color: #94a3b8;
          margin: 7px 0 0;
        }

        .date-chip {
          background: white;
          border: 1px solid #e8eaf0;
          padding: 10px 14px;
          border-radius: 9px;
          font-size: 11px;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .stat-card {
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 13px;
          padding: 19px;
          cursor: pointer;
          transition: .2s;
          min-width: 0;
        }

        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(30,41,59,.06);
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-icon {
          width: 39px;
          height: 39px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-number {
          font-size: 27px;
          font-weight: 800;
          margin-top: 17px;
          color: #202944;
        }

        .stat-title {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          margin-top: 4px;
        }

        .stat-description {
          font-size: 10px;
          color: #a0a7b6;
          margin-top: 10px;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          gap: 10px;
        }

        .section-heading h3 {
          font-size: 14px;
          font-weight: 800;
          color: #202944;
          margin: 0;
        }

        .section-heading p {
          color: #94a3b8;
          font-size: 10px;
          margin: 5px 0 0;
        }

        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(6,minmax(0,1fr));
          gap: 12px;
          margin-bottom: 24px;
        }

        .quick-action {
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 11px;
          padding: 15px 12px;
          cursor: pointer;
          text-align: left;
          transition: .2s;
          min-width: 0;
        }

        .quick-action:hover {
          border-color: #c7d2fe;
          transform: translateY(-2px);
        }

        .quick-action-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          margin-bottom: 11px;
        }

        .quick-action strong {
          font-size: 11px;
          display: block;
          color: #334155;
        }

        .quick-action span {
          font-size: 9px;
          display: block;
          color: #94a3b8;
          margin-top: 5px;
        }

        .dashboard-two-column {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 18px;
          margin-bottom: 20px;
        }

        .dashboard-panel {
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 13px;
          padding: 19px;
          min-width: 0;
        }

        .range-buttons {
          display: flex;
          gap: 5px;
        }

        .range-button {
          border: none;
          background: #f8fafc;
          color: #94a3b8;
          padding: 6px 9px;
          border-radius: 6px;
          font-size: 10px;
          cursor: pointer;
        }

        .range-button.active {
          background: #eef2ff;
          color: #4f46e5;
          font-weight: 800;
        }

        .chart-area {
          height: 190px;
          position: relative;
          margin-top: 15px;
          border-bottom: 1px solid #edf0f5;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 46px,
            #f1f3f8 47px
          );
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chart-empty {
          text-align: center;
          color: #94a3b8;
          font-size: 11px;
          background: rgba(255,255,255,.9);
          padding: 12px;
          border-radius: 9px;
        }

        .chart-empty strong {
          display: block;
          color: #64748b;
          margin-bottom: 5px;
        }

        .chart-legend {
          display: flex;
          gap: 17px;
          margin-top: 14px;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          color: #64748b;
        }

        .legend-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        .status-layout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          padding: 12px 0;
        }

        .status-donut {
          width: 135px;
          height: 135px;
          border-radius: 50%;
          background: conic-gradient(
            #3b82f6 0% 20%,
            #f59e0b 20% 40%,
            #8b5cf6 40% 60%,
            #10b981 60% 80%,
            #ef4444 80% 100%
          );
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .status-donut-inner {
          width: 93px;
          height: 93px;
          border-radius: 50%;
          background: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .status-donut-inner strong {
          font-size: 22px;
          color: #202944;
        }

        .status-donut-inner span {
          font-size: 9px;
          color: #94a3b8;
        }

        .status-list {
          flex: 1;
          min-width: 0;
        }

        .status-list-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin: 10px 0;
          font-size: 10px;
          color: #64748b;
        }

        .status-name {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .status-color {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        .status-count {
          color: #334155;
          font-weight: 800;
        }

        .table-panel {
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 13px;
          overflow: hidden;
          margin-bottom: 20px;
        }

        .table-header {
          padding: 18px 19px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .table-header h3 {
          font-size: 14px;
          color: #202944;
          margin: 0;
        }

        .table-header p {
          font-size: 10px;
          color: #94a3b8;
          margin: 5px 0 0;
        }

        .view-all-button {
          background: #eef2ff;
          color: #4f46e5;
          border: none;
          border-radius: 7px;
          padding: 8px 12px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .table-scroll {
          overflow-x: auto;
        }

        .leads-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 600px;
        }

        .leads-table th {
          background: #f8fafc;
          padding: 12px 18px;
          text-align: left;
          color: #94a3b8;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .leads-table td {
          padding: 13px 18px;
          border-top: 1px solid #f1f3f7;
          font-size: 11px;
          color: #64748b;
        }

        .lead-name {
          color: #334155;
          font-weight: 700;
        }

        .lead-company {
          color: #94a3b8;
          font-size: 9px;
          margin-top: 4px;
        }

        .status-badge {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
        }

        .status-new {
          color: #2563eb;
          background: #dbeafe;
        }

        .status-followup {
          color: #b45309;
          background: #fef3c7;
        }

        .status-interested {
          color: #7c3aed;
          background: #ede9fe;
        }

        .status-converted {
          color: #059669;
          background: #d1fae5;
        }

        .status-lost {
          color: #dc2626;
          background: #fee2e2;
        }

        .empty-state {
          padding: 30px 15px;
          text-align: center;
          color: #94a3b8;
          font-size: 11px;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .activity-item {
          display: flex;
          gap: 11px;
          padding: 12px 0;
          border-bottom: 1px solid #f1f3f7;
        }

        .activity-icon {
          width: 31px;
          height: 31px;
          background: #eef2ff;
          color: #6366f1;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .activity-text {
          font-size: 10px;
          color: #64748b;
          line-height: 1.5;
        }

        .activity-text strong {
          color: #334155;
        }

        .activity-time {
          font-size: 9px;
          color: #a0a7b6;
          margin-top: 4px;
        }

        .followup-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #f1f3f7;
          gap: 10px;
        }

        .followup-item strong {
          display: block;
          color: #334155;
          font-size: 11px;
        }

        .followup-item span {
          display: block;
          font-size: 9px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .followup-time {
          background: #fff7ed;
          color: #ea580c;
          padding: 6px 8px;
          border-radius: 6px;
          font-size: 9px;
          white-space: nowrap;
        }

        .error-message {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 9px;
          padding: 12px 15px;
          font-size: 11px;
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .retry-button {
          border: none;
          background: white;
          color: #dc2626;
          border-radius: 6px;
          padding: 7px 10px;
          cursor: pointer;
          font-size: 10px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .notification-menu {
          position: absolute;
          right: 0;
          top: 45px;
          width: 230px;
          background: white;
          border: 1px solid #e8eaf0;
          border-radius: 10px;
          box-shadow: 0 10px 30px rgba(0,0,0,.08);
          padding: 15px;
          z-index: 50;
        }

        .notification-menu strong {
          font-size: 12px;
        }

        .notification-menu p {
          font-size: 10px;
          color: #94a3b8;
          margin-bottom: 0;
        }

        .mobile-menu-button {
          display: none;
        }

        @media(max-width:1100px) {
          .quick-actions-grid {
            grid-template-columns: repeat(3,minmax(0,1fr));
          }

          .stats-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:850px) {
          .crm-sidebar {
            position: fixed;
            left: -260px;
            top: 0;
            bottom: 0;
          }

          .crm-sidebar.mobile-open {
            left: 0;
          }

          .mobile-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(15,23,42,.35);
            z-index: 15;
          }

          .mobile-menu-button {
            display: flex;
          }

          .dashboard-two-column {
            grid-template-columns: 1fr;
          }

          .bottom-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width:600px) {
          .dashboard-header {
            padding: 0 14px;
          }

          .dashboard-content {
            padding: 20px 14px 30px;
          }

          .header-user-info,
          .date-chip {
            display: none;
          }

          .welcome-section {
            align-items: flex-start;
            flex-direction: column;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-number {
            font-size: 23px;
          }

          .quick-actions-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .status-layout {
            gap: 10px;
          }

          .status-donut {
            width: 110px;
            height: 110px;
          }

          .status-donut-inner {
            width: 76px;
            height: 76px;
          }

          .status-list-item {
            margin: 7px 0;
          }

          .header-title {
            font-size: 16px;
          }
        }
      `}</style>

      {/* MOBILE OVERLAY */}

      {mobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`crm-sidebar ${
          sidebarOpen ? "" : "collapsed"
        } ${mobileMenuOpen ? "mobile-open" : ""}`}
      >
        <div className="crm-brand">
          <div className="crm-logo">T</div>

          <div className="crm-brand-name">
            Traker <span>CRM</span>
          </div>
        </div>

        <div className="crm-sidebar-content">
          {menuGroups.map((group) => (
            <div className="menu-group" key={group.title}>
              <div className="menu-title">{group.title}</div>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;

                return (
                  <button
                    key={item.name}
                    className={`menu-item ${
                      active ? "active" : ""
                    }`}
                    onClick={() => handleNavigation(item.path)}
                    title={!sidebarOpen ? item.name : ""}
                  >
                    <Icon size={18} />
                    <span className="menu-label">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user-details">
              <strong>{userName}</strong>
              <span>{userRole}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span className="logout-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">
          <div className="header-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={19} />
            </button>

            <button
              className="icon-button"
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
              <div className="header-title">
                Dashboard
              </div>

              <div className="header-date">
                Traker CRM / Overview
              </div>
            </div>
          </div>

          <div className="header-right">
            <div style={{ position: "relative" }}>
              <button
                className="icon-button"
                onClick={() =>
                  setNotificationsOpen(!notificationsOpen)
                }
              >
                <Bell size={18} />
                <span className="notification-dot" />
              </button>

              {notificationsOpen && (
                <div className="notification-menu">
                  <strong>Notifications</strong>
                  <p>No new notifications available.</p>
                </div>
              )}
            </div>

            <div className="header-user">
              <div className="header-user-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div className="header-user-info">
                <strong>{userName}</strong>
                <span>{userRole}</span>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="dashboard-content">

          {/* WELCOME */}

          <div className="welcome-section">
            <div>
              <h2>
                Welcome back, {userName}!
              </h2>

              <p>
                Here's what's happening with your CRM today.
              </p>
            </div>

            <div className="date-chip">
              <CalendarClock size={15} />
              {today}
            </div>
          </div>

          {/* API ERROR */}

          {error && (
            <div className="error-message">
              <span>{error}</span>

              <button
                className="retry-button"
                onClick={fetchLeads}
              >
                <RefreshCw size={13} />
                Retry
              </button>
            </div>
          )}

          {/* SUMMARY CARDS */}

          <div className="stats-grid">
            {summaryStats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="stat-card"
                  key={stat.title}
                  onClick={() => navigate(stat.path)}
                >
                  <div className="stat-top">
                    <div
                      className="stat-icon"
                      style={{
                        color: stat.color,
                        background: stat.bg,
                      }}
                    >
                      <Icon size={20} />
                    </div>

                    <ArrowUpRight
                      size={17}
                      color="#cbd5e1"
                    />
                  </div>

                  <div className="stat-number">
                    {loading ? (
                      "..."
                    ) : (
                      stat.value
                    )}
                  </div>

                  <div className="stat-title">
                    {stat.title}
                  </div>

                  <div className="stat-description">
                    {stat.description}
                  </div>
                </div>
              );
            })}
          </div>

          {/* QUICK ACTIONS */}

          <div className="section-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Access your important CRM sections</p>
            </div>
          </div>

          <div className="quick-actions-grid">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <div
                  className="quick-action"
                  key={action.title}
                  onClick={() => navigate(action.path)}
                >
                  <div
                    className="quick-action-icon"
                    style={{
                      background: `${action.color}15`,
                      color: action.color,
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <strong>{action.title}</strong>
                  <span>{action.description}</span>
                </div>
              );
            })}
          </div>

          {/* ANALYTICS AND STATUS */}

          <div className="dashboard-two-column">

            {/* LEAD ANALYTICS */}

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h3>Leads Analytics</h3>
                  <p>Lead performance overview</p>
                </div>

                <div className="range-buttons">
                  {["7D", "30D", "6M"].map((range) => (
                    <button
                      key={range}
                      className={`range-button ${
                        chartRange === range ? "active" : ""
                      }`}
                      onClick={() => setChartRange(range)}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div className="chart-area">
                <div className="chart-empty">
                  <strong>
                    {totalLeads > 0
                      ? `${totalLeads} leads loaded`
                      : "No analytics data yet"}
                  </strong>

                  {totalLeads > 0
                    ? "Lead records are connected to your CRM."
                    : "Add leads to start tracking performance."}
                </div>
              </div>

              <div className="chart-legend">
                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#6366f1" }}
                  />
                  Total Leads: {totalLeads}
                </div>

                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#10b981" }}
                  />
                  Converted: {convertedLeads}
                </div>
              </div>
            </div>

            {/* STATUS OVERVIEW */}

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h3>Lead Status Overview</h3>
                  <p>Current lead distribution</p>
                </div>
              </div>

              <div className="status-layout">
                <div
                  className="status-donut"
                  style={{
                    background: totalLeads === 0
                      ? "#e5e7eb"
                      : `conic-gradient(
                        ${statusData
                          .map((item, index, arr) => {
                            const previous = arr
                              .slice(0, index)
                              .reduce(
                                (sum, current) => sum + current.count,
                                0
                              );

                            const start =
                              (previous / totalLeads) * 100;

                            const end =
                              ((previous + item.count) /
                                totalLeads) *
                              100;

                            return `${item.color} ${start}% ${end}%`;
                          })
                          .join(",")}
                      )`,
                  }}
                >
                  <div className="status-donut-inner">
                    <strong>{totalLeads}</strong>
                    <span>Total Leads</span>
                  </div>
                </div>

                <div className="status-list">
                  {statusData.map((item) => (
                    <div
                      className="status-list-item"
                      key={item.name}
                    >
                      <div className="status-name">
                        <span
                          className="status-color"
                          style={{
                            background: item.color,
                          }}
                        />

                        {item.name}
                      </div>

                      <span className="status-count">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RECENT LEADS */}

          <div className="table-panel">
            <div className="table-header">
              <div>
                <h3>Recent Leads</h3>
                <p>Latest leads added to your CRM</p>
              </div>

              <button
                className="view-all-button"
                onClick={() => navigate("/leads")}
              >
                View All Leads
              </button>
            </div>

            <div className="table-scroll">
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Lead Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6">
                        <div className="empty-state">
                          Loading leads...
                        </div>
                      </td>
                    </tr>
                  ) : recentLeads.length === 0 ? (
                    <tr>
                      <td colSpan="6">
                        <div className="empty-state">
                          <Inbox size={28} />
                          <div>No leads yet</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    recentLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td>
                          <div className="lead-name">
                            {lead.name || "-"}
                          </div>
                        </td>

                        <td>{lead.email || "-"}</td>

                        <td>{lead.phone || "-"}</td>

                        <td>
                          {lead.company || "-"}
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              getStatusClass(lead.status)
                            }`}
                          >
                            {lead.status || "New"}
                          </span>
                        </td>

                        <td>
                          {formatDate(lead.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

    

          <div className="bottom-grid">

            {/* RECENT ACTIVITIES */}

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h3>Recent Activities</h3>
                  <p>Latest CRM activities</p>
                </div>

                <Activity size={18} color="#94a3b8" />
              </div>

              <div className="empty-state">
                <Activity size={27} />
                <div>No recent activities</div>
              </div>
            </div>

            {/* TODAY FOLLOWUPS */}

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h3>Today's Follow-ups</h3>
                  <p>Follow-up schedule</p>
                </div>

                <CalendarClock
                  size={18}
                  color="#94a3b8"
                />
              </div>

              <div className="empty-state">
                <Clock size={27} />
                <div>No follow-ups scheduled</div>
              </div>
            </div>

          </div>

          {/* FOOTER */}

          <div
            style={{
              textAlign: "center",
              color: "#a0a7b6",
              fontSize: "10px",
              marginTop: "25px",
            }}
          >
            Traker CRM Dashboard
          </div>

        </div>
      </main>
    </div>
  );
};

export default Dashboard;