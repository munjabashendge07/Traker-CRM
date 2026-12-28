import { useState } from "react";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../services/api";
import "./Home.css";
import "./Contact.css";


const ROLE_OPTIONS = ["Sales Team", "Business Owner", "Agency"];

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  role: "",
  company: "",
  message: "",
  website: "", 
};

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitNotice) {
      setSubmitNotice(null);
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, "");
    const trimmedEmail = formData.email.trim();
    const trimmedCompany = formData.company.trim();
    const trimmedMessage = formData.message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      nextErrors.name = "Please enter your name (2 to 80 characters).";
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = "Please enter a valid phone number (10 to 15 digits).";
    }

    if (
      trimmedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!ROLE_OPTIONS.includes(formData.role)) {
      nextErrors.role = "Please select an option.";
    }

    if (trimmedCompany.length > 100) {
      nextErrors.company = "Company name must be 100 characters or fewer.";
    }

    if (trimmedMessage.length < 5 || trimmedMessage.length > 1000) {
      nextErrors.message = "Please enter your message (5 to 1000 characters).";
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitNotice(null);

    try {
      const response = await API.post("/public/enquiry", {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        role: formData.role,
        company: formData.company.trim(),
        message: formData.message.trim(),
        website: formData.website,
      });

      if (response.status === 200 || response.status === 201) {
        setSubmitNotice({
          type: "success",
          text: "Thank you. Your enquiry has been received. Our team will contact you.",
        });
        setFormData(INITIAL_FORM);
        setErrors({});
      } else {
        setSubmitNotice({
          type: "error",
          text: "Could not send your enquiry. Please try again.",
        });
      }
    } catch {
      setSubmitNotice({
        type: "error",
        text: "Could not send your enquiry. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="traker-home contact-page">
      {/* NAVBAR */}
      <PublicNavbar />

      {/* BANNER */}
      <section className="cnt-banner">
        <p className="eyebrow">GET IN TOUCH</p>
        <h1>
          Contact <span>Traker CRM.</span>
        </h1>
        <p className="cnt-lead">
          Send your enquiry below to start using Traker CRM for your team.
        </p>
      </section>

      {/* CONTACT CONTENT */}
      <section className="cnt-section">
        <div className="cnt-grid cnt-grid-single">

          {/* ENQUIRY FORM */}
          <form className="cnt-form" onSubmit={handleSubmit} noValidate>
            <h2>Send an Enquiry</h2>
            <p className="cnt-form-sub">
              Fields marked with <span className="cnt-req">*</span> are
              required.
            </p>

            {/* Hidden honeypot field for spam protection */}
            <div className="cnt-hp" aria-hidden="true">
              <label htmlFor="cnt-website">Website</label>
              <input
                id="cnt-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={handleChange}
              />
            </div>

            <div className="cnt-row">
              <div className="cnt-field">
                <label htmlFor="cnt-name">
                  Name <span className="cnt-req">*</span>
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  name="name"
                  placeholder="Your full name"
                  maxLength={80}
                  value={formData.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <span className="cnt-error">{errors.name}</span>
                )}
              </div>

              <div className="cnt-field">
                <label htmlFor="cnt-phone">
                  Phone <span className="cnt-req">*</span>
                </label>
                <input
                  id="cnt-phone"
                  type="tel"
                  name="phone"
                  placeholder="Your phone number"
                  maxLength={20}
                  value={formData.phone}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <span className="cnt-error">{errors.phone}</span>
                )}
              </div>
            </div>

            <div className="cnt-row">
              <div className="cnt-field">
                <label htmlFor="cnt-email">Email</label>
                <input
                  id="cnt-email"
                  type="email"
                  name="email"
                  placeholder="Your email (optional)"
                  maxLength={120}
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="cnt-error">{errors.email}</span>
                )}
              </div>

              <div className="cnt-field">
                <label htmlFor="cnt-role">
                  I am a <span className="cnt-req">*</span>
                </label>
                <select
                  id="cnt-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.role)}
                >
                  <option value="">Select an option</option>
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <span className="cnt-error">{errors.role}</span>
                )}
              </div>
            </div>

            <div className="cnt-field">
              <label htmlFor="cnt-company">Company name</label>
              <input
                id="cnt-company"
                type="text"
                name="company"
                placeholder="Company name (optional)"
                maxLength={100}
                value={formData.company}
                onChange={handleChange}
                aria-invalid={Boolean(errors.company)}
              />
              {errors.company && (
                <span className="cnt-error">{errors.company}</span>
              )}
            </div>

            <div className="cnt-field">
              <label htmlFor="cnt-message">
                Message <span className="cnt-req">*</span>
              </label>
              <textarea
                id="cnt-message"
                name="message"
                rows="5"
                maxLength={1000}
                placeholder="Tell us about your team and requirements"
                value={formData.message}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && (
                <span className="cnt-error">{errors.message}</span>
              )}
            </div>

            {submitNotice && (
              <div
                className={`cnt-notice cnt-notice-${submitNotice.type}`}
                role="status"
              >
                {submitNotice.text}
              </div>
            )}

            <button
              type="submit"
              className="cnt-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send Enquiry →"}
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <PublicFooter />
    </div>
  );
}

export default Contact;
