import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Home.css";
import "./About.css";


const VALUES = [
  {
    n: "01",
    title: "Simple to use",
    text: "Tools that your team can learn quickly without steep training.",
  },
  {
    n: "02",
    title: "Built for India",
    text: "Designed around the way growing businesses sell, follow up and manage customers.",
  },
  {
    n: "03",
    title: "Customer first",
    text: "Every workflow is built to help you stay responsive to every enquiry.",
  },
  {
    n: "04",
    title: "Focused on clarity",
    text: "Clean screens and organized records so nothing gets lost in scattered notes.",
  },
];

const OFFERINGS = [
  {
    icon: "bi-people",
    title: "Lead Management",
    text: "Add, edit, search and delete leads and track each status.",
  },
  {
    icon: "bi-person-check",
    title: "Customer Records",
    text: "Keep customer details and records together.",
  },
  {
    icon: "bi-calendar-check",
    title: "Follow-ups",
    text: "Stay on top of scheduled calls and follow-ups.",
  },
  {
    icon: "bi-bar-chart",
    title: "Reports",
    text: "Review lead activity and overall progress.",
  },
];

function About() {
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const items = page.querySelectorAll(".about-v2-reveal");

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="traker-home about-page about-v2" ref={pageRef}>
      <PublicNavbar />

      {/* HERO SECTION */}
      <section className="about-v2-hero">
        <div className="about-v2-container">
          <span className="about-v2-label">ABOUT US </span>

          <h1>
            About <span>Traker CRM</span>
          </h1>

          <h2>Organise. Manage. Grow.</h2>

          <div className="about-v2-line"></div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="about-v2-who about-v2-container">
        <div className="about-v2-content about-v2-reveal">
          <span className="about-v2-eyebrow">WHAT IS TRAKER CRM </span>

          <h2>What is Traker CRM?</h2>

          <p>
            Traker CRM helps teams manage leads, customers and follow-ups in one place, so every enquiry is recorded and nothing is missed.

          </p>

          <p>
            With Traker CRM, your team can add, update and search leads, track each lead's status from New to Converted, and see lead counts and recent leads on one dashboard.
          </p>
        </div>

        <div className="about-v2-image-wrap about-v2-reveal">
          <div className="about-v2-image-accent"></div>

          <img
            src="/images/customer-counter.jpg"
            alt="Team working together at a customer counter"
          />
        </div>
      </section>

      {/* WHAT THE CRM HELPS WITH */}
      <section className="about-v2-help">
        <div className="about-v2-container">
          <div className="about-v2-heading about-v2-reveal">
            <span className="about-v2-eyebrow">WHAT IT DOES </span>
            <h2>What the CRM helps with</h2>
            <p>
              Keep your important business information organised in one place.
            </p>
          </div>

          <div className="about-v2-cards">
            <article className="about-v2-card about-v2-reveal">
              <div className="about-v2-icon">
                <i className="bi bi-people-fill"></i>
              </div>

              <h3>Keep leads in one place</h3>

              <p>
                Capture and manage lead information with easy search and
                updates.
              </p>
            </article>

            <article className="about-v2-card about-v2-reveal">
              <div className="about-v2-icon">
                <i className="bi bi-person-vcard-fill"></i>
              </div>

              <h3>Never lose a customer record</h3>

              <p>
                Store and access customer details in an organised workspace.
              </p>
            </article>

            <article className="about-v2-card about-v2-reveal">
              <div className="about-v2-icon">
                <i className="bi bi-bar-chart-fill"></i>
              </div>

              <h3>Clear daily overview</h3>

              <p>
                Check lead counts and get a quick overview from the dashboard.
              </p>
            </article>
          </div>

          <div className="about-v2-explore about-v2-reveal">
            <Link to="/services" className="about-v2-button">
              Explore services
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default About;