import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import "./Home.css";

const TELEMETRY_SIGNALS = [
  { icon: "pi pi-video", label: "Face: 1 Detected" },
  { icon: "pi pi-mobile", label: "Phone: Clear" },
  { icon: "pi pi-volume-up", label: "Audio: Quiet" },
  { icon: "pi pi-window-maximize", label: "Tab: Focused" },
];

const FEATURES = [
  {
    icon: "pi pi-eye",
    title: "Real-Time Face Monitoring",
    description:
      "Detects absence from frame and multiple faces directly in the browser using MediaPipe Face Detection without external video storage.",
  },
  {
    icon: "pi pi-mobile",
    title: "Unauthorized Device Alerts",
    description:
      "On-device COCO-SSD object recognition flags smartphones in the webcam feed and records timestamped integrity events.",
  },
  {
    icon: "pi pi-microphone",
    title: "Acoustic & Noise Detection",
    description:
      "Monitors microphone frequency levels continuously via the Web Audio API to catch background speech and ambient disturbances.",
  },
  {
    icon: "pi pi-shield",
    title: "Tab-Switch & Focus Tracking",
    description:
      "Automatically logs when a candidate leaves the assessment tab and applies configurable proctoring penalties upon submission.",
  },
  {
    icon: "pi pi-list-check",
    title: "Multi-Format Exam Builder",
    description:
      "Create timed exams with single-choice, multi-select, true/false, fill-in-the-blanks, image attachments, and negative marking.",
  },
  {
    icon: "pi pi-chart-bar",
    title: "Analytics, Excel & PDF Reports",
    description:
      "Inspect score distributions, proctoring radar charts, export Excel sheets for faculty/admins, and download candidate PDF report cards.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Onboard Institution",
    description:
      "Admins create teacher and student accounts individually or bulk-import student batches from Excel spreadsheets.",
  },
  {
    step: "2",
    title: "Author & Assign Tests",
    description:
      "Teachers configure duration, questions, and AI proctoring rules, then assign tests by department, batch, and section.",
  },
  {
    step: "3",
    title: "Proctored Exam Delivery",
    description:
      "Students verify instructions, take the timed test with live webcam/audio/tab checks, and recover progress safely.",
  },
  {
    step: "4",
    title: "Automated Grading & Audits",
    description:
      "Backend grading computes scores with proctoring penalties and publishes instant reports for students, teachers, and admins.",
  },
];

const ROLE_PORTALS = [
  {
    key: "admin",
    role: "Administrator",
    severity: "danger",
    icon: "pi pi-cog",
    summary:
      "Central control over users, bulk onboarding, and platform-wide analytics.",
    capabilities: [
      "Create & manage teachers and students",
      "Bulk upload student rosters via Excel (.xlsx)",
      "Monitor active users and ongoing tests",
      "Export institution-wide reports and charts",
    ],
    highlights: [
      { label: "User Provisioning", value: "Single + Bulk Excel" },
      { label: "System Metrics", value: "Live Dashboard" },
      { label: "Audit Exports", value: "XLSX & Charts" },
    ],
  },
  {
    key: "teacher",
    role: "Teacher / Instructor",
    severity: "info",
    icon: "pi pi-briefcase",
    summary:
      "End-to-end assessment creation, proctoring setup, and grading insights.",
    capabilities: [
      "Author 4 question types with optional images",
      "Toggle Face, Noise, and Tab-Switch proctoring",
      "Assign tests by department, batch, and section",
      "Review score distributions & proctoring flags",
    ],
    highlights: [
      { label: "Question Types", value: "4 Formats" },
      { label: "Proctor Rules", value: "Configurable" },
      { label: "Class Analytics", value: "Box, Bar & Radar" },
    ],
  },
  {
    key: "student",
    role: "Student / Candidate",
    severity: "success",
    icon: "pi pi-graduation-cap",
    summary:
      "Distraction-free exam workspace with transparent post-test reporting.",
    capabilities: [
      "View ongoing, completed, and expired tests",
      "Hardware check & clear instructions before launch",
      "Real-time countdown timer & auto-submission",
      "Download detailed PDF performance & flag reports",
    ],
    highlights: [
      { label: "Exam Experience", value: "Browser-Native" },
      { label: "Timer Recovery", value: "Persisted State" },
      { label: "Scorecard", value: "Instant PDF" },
    ],
  },
];

const SECURITY_PILLARS = [
  {
    icon: "pi pi-lock",
    title: "Protected Answer Keys",
    description:
      "Correct answers are stripped from test payloads during active assessments and only revealed in post-submission reports.",
  },
  {
    icon: "pi pi-refresh",
    title: "Sliding Session Extension",
    description:
      "HttpOnly JWT cookies automatically renew during active assessment and dashboard sessions so users are never logged out mid-work.",
  },
  {
    icon: "pi pi-verified",
    title: "Role-Isolated Authorization",
    description:
      "Server-side role verification and resource ownership checks prevent cross-user access across Admin, Teacher, and Student APIs.",
  },
  {
    icon: "pi pi-check-square",
    title: "Submission Integrity",
    description:
      "Duplicate submission guards, server-side scoring, and bounded duration validation keep grading tamper-resistant.",
  },
];

const DASHBOARD_BY_ROLE = {
  admin: "/admindashboard",
  teacher: "/teacherdashboard",
  student: "/studentdashboard",
};

export default function Home({ isDarkTheme }) {
  const navigate = useNavigate();
  const { loggedIn, user_type } = useSelector((state) => state.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRoleKey, setActiveRoleKey] = useState("admin");

  const activePortal =
    ROLE_PORTALS.find((p) => p.key === activeRoleKey) || ROLE_PORTALS[0];

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      className={`pp-home ${isDarkTheme ? "pp-home--dark" : "pp-home--light"}`}
    >
      {/* Top Navigation */}
      <header className="pp-nav">
        <div className="pp-nav-inner">
          <div
            className="pp-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <span className="pp-brand-icon">
              <i className="pi pi-shield" />
            </span>
            <span>ProctorPulse</span>
          </div>

          <nav className="pp-nav-links" aria-label="Primary Navigation">
            <button
              type="button"
              className="pp-nav-link"
              onClick={() => scrollToSection("features")}
            >
              Features
            </button>
            <button
              type="button"
              className="pp-nav-link"
              onClick={() => scrollToSection("workflow")}
            >
              How It Works
            </button>
            <button
              type="button"
              className="pp-nav-link"
              onClick={() => scrollToSection("roles")}
            >
              Portals
            </button>
            <button
              type="button"
              className="pp-nav-link"
              onClick={() => scrollToSection("security")}
            >
              Security
            </button>
          </nav>

          <div className="pp-nav-actions">
            <Button
              label="Live Demo"
              icon="pi pi-play"
              outlined
              size="small"
              onClick={() => navigate("/demo")}
            />
            {loggedIn ? (
              <Button
                label="Dashboard"
                icon="pi pi-th-large"
                size="small"
                onClick={() =>
                  navigate(DASHBOARD_BY_ROLE[user_type] || "/login")
                }
              />
            ) : (
              <Button
                label="Sign In"
                icon="pi pi-sign-in"
                size="small"
                onClick={() => navigate("/login")}
              />
            )}
            <Button
              icon={mobileMenuOpen ? "pi pi-times" : "pi pi-bars"}
              text
              rounded
              size="small"
              className="pp-mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            />
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          className={`pp-mobile-drawer ${
            mobileMenuOpen ? "pp-mobile-drawer--open" : ""
          }`}
        >
          <button
            type="button"
            className="pp-nav-link"
            style={{ textAlign: "left" }}
            onClick={() => scrollToSection("features")}
          >
            Features
          </button>
          <button
            type="button"
            className="pp-nav-link"
            style={{ textAlign: "left" }}
            onClick={() => scrollToSection("workflow")}
          >
            How It Works
          </button>
          <button
            type="button"
            className="pp-nav-link"
            style={{ textAlign: "left" }}
            onClick={() => scrollToSection("roles")}
          >
            Portals
          </button>
          <button
            type="button"
            className="pp-nav-link"
            style={{ textAlign: "left" }}
            onClick={() => scrollToSection("security")}
          >
            Security
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pp-hero">
        <div className="pp-container">
          <div className="pp-hero-grid">
            <div>
              <div className="pp-badge">
                <i className="pi pi-sparkles" />
                <span>AI-Powered Assessment Integrity</span>
              </div>
              <h1 className="pp-hero-title">
                Run Fair, <span className="pp-hero-gradient">AI-Proctored</span>{" "}
                Online Exams Without Friction
              </h1>
              <p className="pp-hero-subtitle">
                ProctorPulse unifies real-time browser AI monitoring, role-based
                test administration, automated grading, and exportable audit
                reports—built for institutions and instructors.
              </p>
              <div className="pp-hero-cta">
                <Button
                  label="Try Live Demo"
                  icon="pi pi-users"
                  size="large"
                  onClick={() => navigate("/demo")}
                />
                <Button
                  label={loggedIn ? "Open My Dashboard" : "Sign In to Portal"}
                  icon={loggedIn ? "pi pi-arrow-right" : "pi pi-sign-in"}
                  severity="secondary"
                  outlined
                  size="large"
                  onClick={() =>
                    navigate(
                      loggedIn
                        ? DASHBOARD_BY_ROLE[user_type] || "/login"
                        : "/login"
                    )
                  }
                />
              </div>
              <div className="pp-hero-trust">
                <span>
                  <i
                    className="pi pi-check-circle"
                    style={{ color: "#10b981" }}
                  />
                  Client-side TensorFlow.js
                </span>
                <span>
                  <i
                    className="pi pi-check-circle"
                    style={{ color: "#10b981" }}
                  />
                  Zero browser extensions
                </span>
                <span>
                  <i
                    className="pi pi-check-circle"
                    style={{ color: "#10b981" }}
                  />
                  PDF &amp; Excel reporting
                </span>
              </div>
            </div>

            {/* Interactive Live Proctoring Workspace Preview */}
            <div className="pp-preview-shell">
              <div className="pp-preview-topbar">
                <div className="pp-window-dots">
                  <span style={{ backgroundColor: "#ef4444" }} />
                  <span style={{ backgroundColor: "#f59e0b" }} />
                  <span style={{ backgroundColor: "#10b981" }} />
                </div>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, opacity: 0.8 }}>
                  Live Exam · 14:32 Left
                </span>
                <span className="pp-status-pill">
                  <i
                    className="pi pi-circle-fill"
                    style={{ fontSize: "0.55rem" }}
                  />
                  Verified
                </span>
              </div>

              <div className="pp-preview-body">
                <div className="pp-preview-cam-row">
                  <div className="pp-cam-box" aria-hidden="true">
                    <i
                      className="pi pi-user"
                      style={{ fontSize: "2rem", color: "var(--pp-accent)" }}
                    />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.98rem", marginBottom: "0.25rem" }}>
                      AI Proctoring Engine
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--pp-muted)", lineHeight: 1.45 }}>
                      Continuous webcam, audio, and focus telemetry running
                      locally in the candidate&apos;s browser.
                    </div>
                  </div>
                </div>

                <div className="pp-telemetry-list">
                  {TELEMETRY_SIGNALS.map((signal) => (
                    <div className="pp-telemetry-chip" key={signal.label}>
                      <i className={signal.icon} />
                      <span style={{ fontWeight: 600 }}>{signal.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Metrics Strip */}
      <section className="pp-stats-strip">
        <div className="pp-container">
          <div className="pp-stats-grid">
            <div>
              <div className="pp-stat-value">4 Signals</div>
              <div className="pp-stat-label">Face, Phone, Noise &amp; Tab AI</div>
            </div>
            <div>
              <div className="pp-stat-value">4 Formats</div>
              <div className="pp-stat-label">
                MCQ, Multi, True/False &amp; Fill-in
              </div>
            </div>
            <div>
              <div className="pp-stat-value">3 Portals</div>
              <div className="pp-stat-label">
                Admin, Teacher &amp; Student Views
              </div>
            </div>
            <div>
              <div className="pp-stat-value">PDF &amp; XLSX</div>
              <div className="pp-stat-label">
                One-Click Audit &amp; Score Exports
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="pp-section">
        <div className="pp-container">
          <div className="pp-section-header">
            <h2 className="pp-section-title">
              Everything Needed for Secure Online Assessments
            </h2>
            <p className="pp-section-subtitle">
              From automated multi-signal proctoring in the browser to rich
              analytics for educators, ProctorPulse handles the complete exam
              lifecycle.
            </p>
          </div>
          <div className="pp-grid-3">
            {FEATURES.map((feature) => (
              <div className="pp-card" key={feature.title}>
                <span className="pp-card-accent-bar" />
                <div>
                  <span className="pp-card-icon">
                    <i className={feature.icon} />
                  </span>
                  <h3 className="pp-card-title">{feature.title}</h3>
                  <p className="pp-card-text">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="pp-section pp-section--alt">
        <div className="pp-container">
          <div className="pp-section-header">
            <h2 className="pp-section-title">How ProctorPulse Works</h2>
            <p className="pp-section-subtitle">
              Four streamlined steps from institution onboarding to verified
              student scorecards.
            </p>
          </div>
          <div className="pp-grid-4">
            {WORKFLOW_STEPS.map((item) => (
              <div className="pp-card" key={item.step}>
                <div>
                  <span className="pp-step-num">{item.step}</span>
                  <h3 className="pp-card-title">{item.title}</h3>
                  <p className="pp-card-text">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Role-Based Portals Section */}
      <section id="roles" className="pp-section">
        <div className="pp-container">
          <div className="pp-section-header">
            <h2 className="pp-section-title">
              Dedicated Portals for Every Role
            </h2>
            <p className="pp-section-subtitle">
              Select a role below to preview its workspace capabilities, then
              try it live in our Demo environment.
            </p>
          </div>

          <div className="pp-role-tabs" role="tablist" aria-label="Role Portals">
            {ROLE_PORTALS.map((portal) => (
              <Button
                key={portal.key}
                label={portal.role}
                icon={portal.icon}
                outlined={activeRoleKey !== portal.key}
                onClick={() => setActiveRoleKey(portal.key)}
              />
            ))}
          </div>

          <div className="pp-role-showcase">
            <div>
              <div style={{ marginBottom: "0.75rem" }}>
                <Tag
                  value={activePortal.role}
                  severity={activePortal.severity}
                />
              </div>
              <h3 style={{ fontSize: "1.45rem", margin: "0 0 0.6rem" }}>
                {activePortal.role} Workspace
              </h3>
              <p className="pp-card-text">{activePortal.summary}</p>
              <ul className="pp-role-list">
                {activePortal.capabilities.map((cap) => (
                  <li key={cap}>
                    <i className="pi pi-check-circle" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
              <Button
                label={`Try ${activePortal.role} in Demo`}
                icon="pi pi-arrow-right"
                onClick={() => navigate("/demo")}
              />
            </div>

            <div className="pp-role-metrics-box">
              {activePortal.highlights.map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: "0.75rem",
                    borderBottom: "1px solid var(--pp-border)",
                  }}
                >
                  <span style={{ color: "var(--pp-muted)", fontSize: "0.92rem" }}>
                    {item.label}
                  </span>
                  <strong style={{ color: "var(--pp-accent)" }}>
                    {item.value}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="pp-section pp-section--alt">
        <div className="pp-container">
          <div className="pp-section-header">
            <h2 className="pp-section-title">
              Built for Assessment Integrity &amp; Session Security
            </h2>
            <p className="pp-section-subtitle">
              Hardened authentication, server-side evaluation, and active
              session extension protect both candidates and exam content.
            </p>
          </div>
          <div className="pp-grid-2">
            {SECURITY_PILLARS.map((pillar) => (
              <div className="pp-card" key={pillar.title}>
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    className="pp-card-icon"
                    style={{ flexShrink: 0, marginBottom: 0 }}
                  >
                    <i className={pillar.icon} />
                  </span>
                  <div>
                    <h3 className="pp-card-title">{pillar.title}</h3>
                    <p className="pp-card-text">{pillar.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="pp-section">
        <div className="pp-container">
          <div className="pp-cta-banner">
            <h2
              style={{
                fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                margin: "0 0 0.75rem",
              }}
            >
              Explore ProctorPulse Live in Seconds
            </h2>
            <p
              style={{
                maxWidth: "620px",
                margin: "0 auto 1.75rem",
                opacity: 0.9,
                lineHeight: 1.6,
              }}
            >
              Jump into our pre-configured Demo page to test Admin, Teacher, and
              Student workflows with one click, or sign in with your institution
              account.
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <Button
                label="Open Demo Credentials"
                icon="pi pi-users"
                size="large"
                severity="warning"
                onClick={() => navigate("/demo")}
              />
              <Button
                label="Sign In"
                icon="pi pi-sign-in"
                size="large"
                severity="secondary"
                onClick={() => navigate("/login")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pp-footer">
        <div className="pp-container">
          <div className="pp-footer-inner">
            <div>
              <strong>ProctorPulse</strong> · AI-Powered Online Assessment
              Proctoring System
            </div>
            <div className="pp-footer-links">
              <button
                type="button"
                className="pp-nav-link"
                onClick={() => navigate("/demo")}
              >
                Demo Accounts
              </button>
              <button
                type="button"
                className="pp-nav-link"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
              <button
                type="button"
                className="pp-nav-link"
                onClick={() => navigate("/forgotpassword")}
              >
                Reset Password
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
