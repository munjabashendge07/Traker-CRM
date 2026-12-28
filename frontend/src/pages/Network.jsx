import { useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Home.css";
import "./Network.css";

const NETWORK_TYPES = [
  {
    id: "sales",
    title: "Sales Teams",
    icon: "bi-people",
    heading: "Manage your sales activities in one place",
    description:
      "Keep your leads organised and make it easier to track customer conversations.",
    points: [
      "Add and manage new leads.",
      "Update lead status as conversations progress.",
      "Maintain notes and customer details.",
      "Track follow-ups in one place."
    ]
  },
  {
    id: "owners",
    title: "Business Owners",
    icon: "bi-building",
    heading: "Get a clear view of your business records",
    description:
      "Organise customer information and monitor important CRM activities.",
    points: [
      "View lead and customer records.",
      "Monitor employee and follow-up counts.",
      "Check dashboard activity.",
      "Keep business information organised."
    ]
  },
  {
    id: "agencies",
    title: "Agencies",
    icon: "bi-briefcase",
    heading: "Keep enquiries and customer records organised",
    description:
      "Give your team a central place to manage enquiries and customer information.",
    points: [
      "Record incoming enquiries as leads.",
      "Search and update lead records.",
      "Maintain customer details.",
      "Review lead status information."
    ]
  }
];

const BENEFITS = [
  {
    icon: "bi-kanban",
    title: "Organised Lead Management",
    text: "Add, update, search and manage lead records from one place."
  },
  {
    icon: "bi-person-lines-fill",
    title: "Customer Records",
    text: "Keep important customer details organised together."
  },
  {
    icon: "bi-speedometer2",
    title: "Dashboard Overview",
    text: "View important CRM counts and recent activity."
  }
];

function Network() {
  const [activeTab, setActiveTab] = useState("sales");

  const activeData = NETWORK_TYPES.find(
    (item) => item.id === activeTab
  );

  return (
    <div className="traker-home network-page">
      <PublicNavbar />

      {/* HERO */}
      <section className="net-banner">
        <p className="eyebrow">BUILT FOR YOUR BUSINESS</p>

        <h1>
          Who can use <span>Traker CRM?</span>
        </h1>

        <p className="net-lead">
          A simple platform to organise leads, customer records
          and everyday CRM activities.
        </p>
      </section>

      {/* INTERACTIVE TABS */}
      <section className="net-section">
        <div className="net-heading">
          <span>OUR NETWORK</span>
          <h2>Designed for different teams</h2>
          <p>
            Explore how different businesses can use Traker CRM.
          </p>
        </div>

        <div className="net-tabs" role="tablist" aria-label="Who can use Traker CRM">
          {NETWORK_TYPES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeTab === item.id}
              className={`net-tab ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true"></i>
              {item.title}
            </button>
          ))}
        </div>

        {activeData && (
          <div className="net-tab-content" role="tabpanel">
            <div className="net-content-icon">
              <i className={`bi ${activeData.icon}`} aria-hidden="true"></i>
            </div>

            <div className="net-content-text">
              <h3>{activeData.heading}</h3>
              <p>{activeData.description}</p>

              <ul>
                {activeData.points.map((point, index) => (
                  <li key={index}>
                    <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* WHY TRAKER CRM */}
      <section className="net-benefits">
        <div className="net-heading">
          <span>WHY TRAKER CRM</span>
          <h2>Keep your work organised</h2>
          <p>
            Manage your important CRM activities through one platform.
          </p>
        </div>

        <div className="net-benefit-grid">
          {BENEFITS.map((item, index) => (
            <article className="net-benefit-card" key={index}>
              <div className="net-benefit-icon">
                <i className={`bi ${item.icon}`} aria-hidden="true"></i>
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>


      <PublicFooter />
    </div>
  );
}

export default Network;