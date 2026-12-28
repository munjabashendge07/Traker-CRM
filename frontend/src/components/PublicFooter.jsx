import React from "react";
import { Link } from "react-router-dom";
import "./PublicFooter.css";

const QUICK_LINKS = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Services", path: "/services" },
  { name: "Network", path: "/network" },
  { name: "Contact", path: "/contact" },
];

const SOCIAL_LINKS = [
  
  { name: "Instagram", url: "https://www.instagram.com/traker.live/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/traker-live/" }, 
];

function SocialIcon({ name }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true };
  if (name === "Facebook") {
    return (
      <svg {...common}>
        <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V14h2.7v8h3.1z" />
      </svg>
    );
  }
  if (name === "Instagram") {
    return (
      <svg {...common}>
        <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.2-3.1a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.8 3.7-1.8 4 0 4.7 2.6 4.7 6v5.3h-4v-4.7c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.8h-4v-11z" />
    </svg>
  );
}

export default function PublicFooter() {
  const year = new Date().getFullYear();
  const socials = SOCIAL_LINKS.filter((s) => s.url && s.url.startsWith("https://"));

  return (
    <footer className="public-footer">
      <div className="public-footer__inner">
        <div className="public-footer__brand">
          <h2 className="public-footer__logo">
            TRAKER <span>CRM</span>
          </h2>
          <p className="public-footer__about">
            Traker CRM helps teams manage leads, customers and follow-ups.
          </p>

          {socials.length > 0 && (
            <div className="public-footer__follow">
              <h3 className="public-footer__heading">Follow us</h3>
              <div className="public-footer__social">
                {socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    title={s.name}
                    className="public-footer__social-link"
                  >
                    <SocialIcon name={s.name} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <nav className="public-footer__links" aria-label="Quick links">
          <h3 className="public-footer__heading">Quick Links</h3>
          <ul>
            {QUICK_LINKS.map((l) => (
              <li key={l.path}>
                <Link to={l.path}>{l.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="public-footer__bottom">
        <small>© {year} Traker CRM All Rights Reserved.</small>
      </div>
    </footer>
  );
}