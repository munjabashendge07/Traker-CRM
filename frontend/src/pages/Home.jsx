import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Home.css";

const SLIDE_INTERVAL = 3000;

const HERO_SLIDES = [
  {
    image: "/images/Image3.jpg",
    badge: "TRAKER CRM",
    title: "Manage your leads",
    accent: "in one place.",
    text: "Traker CRM helps your team record leads, follow up on time and see progress on one dashboard.",
    primary: { label: "Explore Our Services →", to: "/services" },
    secondary: { label: "About Traker", to: "/about" },
  },
  {
    image: "/images/Image4.jpg",
    badge: "FOR YOUR TEAM",
    title: "Every customer,",
    accent: "organised.",
    text: "Keep leads, customers and employees together so nothing is missed.",
    primary: { label: "About Traker →", to: "/about" },
    secondary: { label: "Our Network", to: "/network" },
  },
  {
    image: "/images/Image5.jpg",
    badge: "GET STARTED",
    title: "Grow your business with",
    accent: "Traker CRM.",
    text: "Talk to us to start using Traker CRM for your team.",
    primary: { label: "Partner With Us →", to: "/contact" },
    secondary: { label: "Explore Our Services", to: "/services" },
  },
];

const HOME_SERVICES = [
  {
    n: "01",
    icon: "bi-people",
    title: "Lead Management",
    text: "Add, edit, delete, search and filter leads by status and notes.",
  },
  {
    n: "02",
    icon: "bi-person-vcard",
    title: "Customer Records",
    text: "Keep customer details organised together in one place.",
  },
  {
    n: "03",
    icon: "bi-calendar2-check",
    title: "Follow-ups",
    text: "Track follow-ups so your team knows which leads to contact next.",
  },
  {
    n: "04",
    icon: "bi-bar-chart-line",
    title: "Reports",
    text: "Review lead counts, status charts and last-7-days activity.",
  },
];

const WHY_CHOOSE = [
  {
    icon: "bi-funnel",
    title: "Organised Lead Management",
    text: "Record every enquiry with contact details, company, source and notes in one structured list.",
  },
  {
    icon: "bi-person-check",
    title: "Customer Records",
    text: "Keep customer information together so your team can access details whenever needed.",
  },
  {
    icon: "bi-speedometer2",
    title: "Dashboard Overview",
    text: "View counts of leads, customers, employees, follow-ups, recent leads and status charts at a glance.",
  },
  {
    icon: "bi-check2-circle",
    title: "Easy Lead Tracking",
    text: "Follow each lead clearly across New, Follow-up, Interested, Converted and Lost statuses.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: "bi-person-plus",
    title: "Add a Lead",
    text: "Enter contact details, company, source and notes into Lead Management.",
  },
  {
    step: "02",
    icon: "bi-arrow-repeat",
    title: "Track Lead Status",
    text: "Update each lead as conversations move from New to Follow-up, Interested, Converted or Lost.",
  },
  {
    step: "03",
    icon: "bi-search",
    title: "Search and Update Records",
    text: "Search leads, filter by status and keep customer records and notes up to date.",
  },
  {
    step: "04",
    icon: "bi-graph-up-arrow",
    title: "View Dashboard",
    text: "Monitor lead counts, recent leads, status distribution and last-7-days activity on one screen.",
  },
];

const USER_TYPES = [
  {
    number: "01",
    icon: "bi-people-fill",
    title: "Sales Teams",
    text: "Track leads, status updates, notes and follow-ups together.",
  },
  {
    number: "02",
    icon: "bi-building",
    title: "Business Owners",
    text: "View leads, customers and business activity from one dashboard.",
  },
  {
    number: "03",
    icon: "bi-briefcase",
    title: "Agencies",
    text: "Keep enquiry details and customer records organised for your team.",
  },
];

function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pageRef = useRef(null);

  // Preload hero images
  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
    });
  }, []);

  // Automatic hero slider
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL);

    return () => window.clearInterval(timer);
  }, []);

  // Scroll reveal animation
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const elements = root.querySelectorAll(".home-reveal");

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <div className="traker-home" ref={pageRef}>
      <PublicNavbar />

      {/* HERO SLIDER */}
      <section
        className="hero-slider"
        aria-label="Traker CRM highlights"
      >
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.image}
            className={`hero-slide-bg ${
              index === activeIndex ? "active" : ""
            }`}
            style={{ backgroundImage: `url("${slide.image}")` }}
            aria-hidden="true"
          />
        ))}

        <div className="hero-slider-overlay" aria-hidden="true" />
        <div className="hero-slider-glow" aria-hidden="true" />

        <div className="hero-slider-inner">
          <div
            className="hero-slider-content"
            key={activeIndex}
            aria-live="polite"
          >
            <span className="hero-slider-badge">
              <span className="hero-badge-dot" />
              {currentSlide.badge}
            </span>

            <h1>
              {currentSlide.title}{" "}
              <span className="hero-title-accent">
                {currentSlide.accent}
              </span>
            </h1>

            <p className="hero-slider-text">
              {currentSlide.text}
            </p>

            <div className="hero-actions">
              <Link
                to={currentSlide.primary.to}
                className="primary-btn hero-slider-primary"
              >
                {currentSlide.primary.label}
              </Link>

              <Link
                to={currentSlide.secondary.to}
                className="outline-btn hero-slider-secondary"
              >
                {currentSlide.secondary.label}
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-slide-progress" aria-hidden="true">
          {HERO_SLIDES.map((slide, index) => (
            <span
              key={slide.image}
              className={index === activeIndex ? "active" : ""}
            />
          ))}
        </div>
      </section>

      {/* ABOUT TRAKER CRM */}
      <section className="home-about home-about-modern">
        <div className="home-about-text home-reveal">
          <p className="section-eyebrow">ABOUT TRAKER CRM</p>

          <h2>
            Manage leads, customers and follow-ups in one place.
          </h2>

          <p className="home-about-description">
            Traker CRM brings your leads, customers, employees,
            follow-ups and reports into one workspace so your team
            stays organised every day.
          </p>

          <div className="home-about-points">
            <article className="home-about-card">
              <span>
                <i className="bi bi-people-fill" aria-hidden="true" />
              </span>
              <div>
                <h3>Leads</h3>
                <p>Record every lead, add notes and filter by status.</p>
              </div>
            </article>

            <article className="home-about-card">
              <span>
                <i className="bi bi-person-check-fill" aria-hidden="true" />
              </span>
              <div>
                <h3>Customers</h3>
                <p>Keep customer details together in one place.</p>
              </div>
            </article>

            <article className="home-about-card">
              <span>
                <i className="bi bi-calendar-check-fill" aria-hidden="true" />
              </span>
              <div>
                <h3>Follow-ups</h3>
                <p>See which leads to follow up next.</p>
              </div>
            </article>
          </div>

          <div className="home-about-cta">
            <Link to="/about" className="primary-btn">
              Read More About Us →
            </Link>
          </div>
        </div>

        <div className="home-about-visual home-reveal">
          <div className="home-about-frame">
            <img
              src="/images/business-counter.jpg"
              alt="Business team working together"
              loading="lazy"
            />
            <div className="home-image-caption">
              <i className="bi bi-grid-1x2-fill" aria-hidden="true" />
              <span>One workspace. Better organisation.</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services-preview">
        <div className="section-heading home-reveal">
          <p className="section-eyebrow">OUR SERVICES</p>
          <h2>Core Traker CRM features</h2>
          <p>
            Manage leads, customers, follow-ups and reports from one
            workspace.
          </p>
        </div>

        <div className="services-grid">
          {HOME_SERVICES.map((service, index) => (
            <Link
              to="/services"
              className="service-card home-service-link home-reveal"
              style={{ transitionDelay: `${index * 70}ms` }}
              key={service.n}
            >
              <div className="service-card-top">
                <div className="service-card-icon">
                  <i className={`bi ${service.icon}`} aria-hidden="true" />
                </div>
                <span className="service-card-num">{service.n}</span>
              </div>

              <h3>{service.title}</h3>
              <p>{service.text}</p>

              <span className="service-card-more">
                Explore service
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <div className="services-preview-cta home-reveal">
          <Link to="/services" className="primary-btn">
            View All Services →
          </Link>
        </div>
      </section>

      {/* WHY CHOOSE TRAKER */}
      <section className="home-why">
        <div className="section-heading home-reveal">
          <p className="section-eyebrow">WHY CHOOSE TRAKER CRM</p>
          <h2>Practical tools built for daily CRM work</h2>
          <p>
            Focused features that keep your sales pipeline, records and
            dashboard clear.
          </p>
        </div>

        <div className="home-why-grid">
          {WHY_CHOOSE.map((item, index) => (
            <article
              className="home-why-card home-reveal"
              style={{ transitionDelay: `${index * 70}ms` }}
              key={item.title}
            >
              <div className="home-why-icon">
                <i className={`bi ${item.icon}`} aria-hidden="true" />
              </div>

              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-how">
        <div className="section-heading home-reveal">
          <p className="section-eyebrow">HOW IT WORKS</p>
          <h2>From new enquiry to dashboard insights</h2>
          <p>
            Four straightforward steps to manage your CRM workflow.
          </p>
        </div>

        <div className="home-how-grid">
          {HOW_IT_WORKS.map((item, index) => (
            <article
              className="home-how-step home-reveal"
              style={{ transitionDelay: `${index * 80}ms` }}
              key={item.step}
            >
              <div className="home-how-head">
                <div className="home-how-icon">
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                </div>
                <span className="home-how-num">{item.step}</span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* WHO CAN USE TRAKER CRM */}
      <section className="home-network">
        <div className="section-heading home-reveal">
          <p className="section-eyebrow">WHO CAN USE IT</p>
          <h2>Built for teams managing leads and customers</h2>
          <p>
            Traker CRM supports teams and businesses that want to keep
            enquiries, customers and follow-ups organised.
          </p>
        </div>

        <div className="home-network-grid">
          {USER_TYPES.map((item, index) => (
            <article
              className="home-network-card home-reveal"
              style={{ transitionDelay: `${index * 80}ms` }}
              key={item.number}
            >
              <div className="home-network-card-top">
                <span className="home-network-number">
                  {item.number}
                </span>
                <div className="home-network-icon">
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                </div>
              </div>

              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <div className="home-network-cta home-reveal">
          <Link to="/network" className="primary-btn">
            See Who Can Use It →
          </Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="home-contact home-reveal">
        <div className="home-contact-copy">
          <p className="home-contact-eyebrow">
            GET STARTED WITH TRAKER CRM
          </p>

          <span className="home-contact-sub">
            Explore our CRM features or send an enquiry to our team.
          </span>
        </div>

        <div className="home-contact-actions">
          <Link to="/contact" className="home-contact-btn">
            Contact Us →
          </Link>

          <Link to="/services" className="home-contact-outline">
            Explore Services
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Home;