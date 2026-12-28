import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import "./Reports.css";

const API_URL = "http://localhost:5000/api/reports";

const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // FETCH REPORTS FROM DATABASE
  const fetchReports = async (initialLoad = false) => {
    try {
      if (initialLoad) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch reports");
      }

      setReport(data.report);

    } catch (error) {
      console.error("Reports Error:", error);
      setError(error.message);

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // LOAD REPORTS WHEN PAGE OPENS
  useEffect(() => {
    fetchReports(true);
  }, []);

  if (loading && !report) {
    return (
      <Layout>
        <div className="reports-page">
          <h2>Loading Reports...</h2>
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="reports-page">
          <h2>Reports & Analytics</h2>
          <p>{error || "No report data available."}</p>

          <button onClick={() => fetchReports(false)}>
            ↻ Try Again
          </button>
        </div>
      </Layout>
    );
  }

  const cards = [
    {
      title: "Total Leads",
      value: report.leads.totalLeads,
      icon: "📋",
    },
    {
      title: "Converted Leads",
      value: report.leads.convertedLeads,
      icon: "✅",
    },
    {
      title: "Total Customers",
      value: report.customers.totalCustomers,
      icon: "👥",
    },
    {
      title: "Active Customers",
      value: report.customers.activeCustomers,
      icon: "🟢",
    },
    {
      title: "Total Employees",
      value: report.employees.totalEmployees,
      icon: "💼",
    },
    {
      title: "Total Follow-ups",
      value: report.followups.totalFollowups,
      icon: "📞",
    },
  ];

  return (
    <Layout>
      <div className="reports-page">

        {/* HEADER */}
        <div className="reports-header">
          <div>
            <h2>Reports & Analytics</h2>
            <p>Business performance overview</p>
          </div>

          <button
            type="button"
            onClick={() => fetchReports(false)}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh Reports"}
          </button>
        </div>

        {error && (
          <p style={{ color: "red" }}>
            {error}
          </p>
        )}

        {/* SUMMARY CARDS */}
        <div className="reports-cards">
          {cards.map((card, index) => (
            <div className="report-card" key={index}>
              <span>{card.icon}</span>

              <div>
                <h3>{card.value ?? 0}</h3>
                <p>{card.title}</p>
              </div>
            </div>
          ))}
        </div>

        {/* STATUS DETAILS */}
        <div className="reports-details">

          <div className="report-detail-card">
            <h3>Lead Status</h3>
            <p>New: {report.leads.newLeads ?? 0}</p>
            <p>Interested: {report.leads.interestedLeads ?? 0}</p>
            <p>Converted: {report.leads.convertedLeads ?? 0}</p>
            <p>Lost: {report.leads.lostLeads ?? 0}</p>
          </div>

          <div className="report-detail-card">
            <h3>Customer Status</h3>
            <p>
              Active: {report.customers.activeCustomers ?? 0}
            </p>
            <p>
              Inactive: {report.customers.inactiveCustomers ?? 0}
            </p>
          </div>

          <div className="report-detail-card">
            <h3>Follow-up Status</h3>
            <p>
              Pending: {report.followups.pendingFollowups ?? 0}
            </p>
            <p>
              Completed: {report.followups.completedFollowups ?? 0}
            </p>
            <p>
              Missed: {report.followups.missedFollowups ?? 0}
            </p>
          </div>

        </div>

        {/* MONTHLY REPORT */}
        <div className="report-monthly-section">
          <h3>Monthly Leads Report</h3>

          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Total Leads</th>
                <th>Converted Leads</th>
              </tr>
            </thead>

            <tbody>
              {report.monthlyReports?.map((item, index) => (
                <tr key={index}>
                  <td>{item.month}</td>
                  <td>{item.totalLeads}</td>
                  <td>{item.convertedLeads}</td>
                </tr>
              ))}

              {(!report.monthlyReports ||
                report.monthlyReports.length === 0) && (
                <tr>
                  <td colSpan="3">
                    No monthly data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </Layout>
  );
};

export default Reports;