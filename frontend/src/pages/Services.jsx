import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Home.css";
import "./Services.css";


export const SERVICES = [
  {
    n: "01",
    title: "Lead Management",
    text: "Add, edit, delete, search and filter leads by status (New, Follow-up, Interested, Converted, Lost) with notes.",
  },
  {
    n: "02",
    title: "Customer Records",
    text: "Keep customer details organised together in one place.",
  },
  {
    n: "03",
    title: "Follow-ups",
    text: "Track lead follow-ups so your team knows who to contact next.",
  },
  {
    n: "04",
    title: "Reports",
    text: "Review lead status charts and last-7-days activity reports.",
  },
  {
    n: "05",
    title: "Team Management",
    text: "Manage employees and admin login with admin-only add, edit and delete access.",
  },
  {
    n: "06",
    title: "Dashboard",
    text: "View counts of leads, customers, employees and follow-ups alongside recent leads and charts.",
  },
];

// eslint-disable-next-line no-unused-vars
const STEPS = [
  {
    n: 1,
    title: "Add your leads",
    text: "Enter a new lead with contact details, company and initial status.",
  },
  {
    n: 2,
    title: "Follow up",
    text: "Update each lead as conversations progress: New, Follow-up, Interested, Converted or Lost.",
  },
  {
    n: 3,
    title: "Track results",
    text: "Use the dashboard and reports to monitor conversions and pending work.",
  },
];

function Services() {
  return (
    <div className="traker-home services-page">
      {/* NAVBAR */}
      <PublicNavbar />

      {/* BANNER */}
      <section className="svc-banner">
        <p className="eyebrow">OUR SERVICES</p>
        <h1>
          Everything your team needs in one  <span>Traker CRM.</span>
        </h1>
        <p className="svc-lead">
          Manage leads, customers, employees, follow-ups and reports from one
          dashboard.
        </p>
      </section>

      {/* SERVICES GRID */}
      <section className="svc-section">
        <div className="svc-grid">
          {SERVICES.map((s) => (
            <article className="svc-card" key={s.n}>
              <span className="svc-num">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>


      {/* FOOTER */}
      <PublicFooter />
    </div>
  );
}

export default Services;
