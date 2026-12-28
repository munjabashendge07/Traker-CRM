import db from "../config/db.js";

export const getReportSummaryModel = async () => {
  const [
    [[leadStats]],
    [[customerStats]],
    [[employeeStats]],
    [[followupStats]],
    [monthlyReports],
  ] = await Promise.all([

    // LEADS
    db.execute(`
      SELECT
        COUNT(*) AS totalLeads,
        SUM(status = 'New') AS newLeads,
        SUM(status = 'Interested') AS interestedLeads,
        SUM(status = 'Converted') AS convertedLeads,
        SUM(status = 'Lost') AS lostLeads
      FROM leads
    `),

    // CUSTOMERS
    db.execute(`
      SELECT
        COUNT(*) AS totalCustomers,
        SUM(status = 'Active') AS activeCustomers,
        SUM(status = 'Inactive') AS inactiveCustomers
      FROM customers
    `),

    // EMPLOYEES
    db.execute(`
      SELECT COUNT(*) AS totalEmployees
      FROM crm
      WHERE role = 'employee'
    `),

    // FOLLOW-UPS
    db.execute(`
      SELECT
        COUNT(*) AS totalFollowups,
        SUM(status = 'Pending') AS pendingFollowups,
        SUM(status = 'Completed') AS completedFollowups,
        SUM(status = 'Missed') AS missedFollowups
      FROM followups
    `),

    // MONTHLY REPORT
    db.execute(`
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') AS month,
        COUNT(*) AS totalLeads,
        SUM(status = 'Converted') AS convertedLeads
      FROM leads
      WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
    `),

  ]);

  return {
    leads: leadStats,
    customers: customerStats,
    employees: employeeStats,
    followups: followupStats,
    monthlyReports,
  };
};