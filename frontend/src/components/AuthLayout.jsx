import React from "react";
import { useNavigate } from "react-router-dom";
import "./AuthLayout.css";

function ProctoringIllustration({ isDark }) {
  const palette = isDark
    ? {
        panelBg: "#111c33",
        panelBorder: "#293b61",
        surface: "#182644",
        surfaceSoft: "#1f3156",
        textPrimary: "#f8fafc",
        textMuted: "#94a3b8",
        gridStroke: "#1e2e4f",
        accent: "#818cf8",
        accentBright: "#38bdf8",
        success: "#34d399",
        successBg: "rgba(16, 185, 129, 0.16)",
        accentBg: "rgba(129, 140, 248, 0.18)",
        barTrack: "#243456",
      }
    : {
        panelBg: "#ffffff",
        panelBorder: "#cbd5e1",
        surface: "#f1f5f9",
        surfaceSoft: "#e2e8f0",
        textPrimary: "#0f172a",
        textMuted: "#475569",
        gridStroke: "#e2e8f0",
        accent: "#4f46e5",
        accentBright: "#0284c7",
        success: "#059669",
        successBg: "rgba(16, 185, 129, 0.12)",
        accentBg: "rgba(79, 70, 229, 0.1)",
        barTrack: "#cbd5e1",
      };

  return (
    <svg
      viewBox="0 0 540 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ProctorPulse AI proctoring and online assessment illustration"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <defs>
        <linearGradient id="ppGradPrimary" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.accent} />
          <stop offset="100%" stopColor={palette.accentBright} />
        </linearGradient>
        <pattern
          id="ppGridPattern"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            stroke={palette.gridStroke}
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Subtle technical grid */}
      <rect
        x="16"
        y="16"
        width="508"
        height="368"
        rx="24"
        fill="url(#ppGridPattern)"
        opacity="0.7"
      />

      {/* Main Assessment Workspace Window */}
      <rect
        x="42"
        y="46"
        width="380"
        height="278"
        rx="16"
        fill={palette.panelBg}
        stroke={palette.panelBorder}
        strokeWidth="2"
      />

      {/* Window Top Bar */}
      <rect
        x="42"
        y="46"
        width="380"
        height="42"
        rx="16"
        fill={palette.surface}
      />
      <rect x="42" y="72" width="380" height="16" fill={palette.surface} />
      <circle cx="66" cy="67" r="5" fill="#ef4444" opacity="0.85" />
      <circle cx="84" cy="67" r="5" fill="#f59e0b" opacity="0.85" />
      <circle cx="102" cy="67" r="5" fill="#10b981" opacity="0.85" />

      {/* Exam Timer Pill */}
      <rect
        x="312"
        y="56"
        width="92"
        height="22"
        rx="11"
        fill={palette.accentBg}
      />
      <circle cx="326" cy="67" r="4" fill={palette.accent} />
      <rect
        x="336"
        y="63"
        width="54"
        height="8"
        rx="4"
        fill={palette.accent}
      />

      {/* Question Card Lines */}
      <rect
        x="66"
        y="110"
        width="165"
        height="12"
        rx="6"
        fill={palette.textPrimary}
        opacity="0.88"
      />
      <rect
        x="66"
        y="132"
        width="230"
        height="9"
        rx="4.5"
        fill={palette.textMuted}
        opacity="0.55"
      />

      {/* Option Rows */}
      <rect
        x="66"
        y="162"
        width="225"
        height="34"
        rx="8"
        fill={palette.accentBg}
        stroke={palette.accent}
        strokeWidth="1.5"
      />
      <circle cx="85" cy="179" r="7" fill="url(#ppGradPrimary)" />
      <path
        d="M82 179 L84.5 181.5 L88.5 176.5"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="102"
        y="174"
        width="126"
        height="10"
        rx="5"
        fill={palette.textPrimary}
        opacity="0.85"
      />

      <rect
        x="66"
        y="206"
        width="225"
        height="34"
        rx="8"
        fill={palette.surface}
        stroke={palette.panelBorder}
        strokeWidth="1"
      />
      <circle
        cx="85"
        cy="223"
        r="7"
        stroke={palette.textMuted}
        strokeWidth="1.5"
      />
      <rect
        x="102"
        y="218"
        width="148"
        height="10"
        rx="5"
        fill={palette.textMuted}
        opacity="0.6"
      />

      <rect
        x="66"
        y="250"
        width="225"
        height="34"
        rx="8"
        fill={palette.surface}
        stroke={palette.panelBorder}
        strokeWidth="1"
      />
      <circle
        cx="85"
        cy="267"
        r="7"
        stroke={palette.textMuted}
        strokeWidth="1.5"
      />
      <rect
        x="102"
        y="262"
        width="110"
        height="10"
        rx="5"
        fill={palette.textMuted}
        opacity="0.6"
      />

      {/* Submit / Progress Footer */}
      <rect
        x="66"
        y="298"
        width="135"
        height="8"
        rx="4"
        fill={palette.barTrack}
      />
      <rect
        x="66"
        y="298"
        width="92"
        height="8"
        rx="4"
        fill="url(#ppGradPrimary)"
      />

      {/* Floating AI Face Proctoring Frame */}
      <rect
        x="328"
        y="112"
        width="174"
        height="148"
        rx="16"
        fill={palette.panelBg}
        stroke={palette.accent}
        strokeWidth="2"
      />
      <rect
        x="342"
        y="126"
        width="146"
        height="96"
        rx="10"
        fill={palette.surface}
      />

      {/* Face Detection Corner Brackets */}
      <path
        d="M362 148 V138 H372 M458 138 H468 V148 M362 200 V210 H372 M458 210 H468 V200"
        stroke={palette.success}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Stylized Candidate Silhouette */}
      <circle cx="415" cy="166" r="16" fill="url(#ppGradPrimary)" opacity="0.9" />
      <path
        d="M387 206 C387 190 399 184 415 184 C431 184 443 190 443 206"
        fill="url(#ppGradPrimary)"
        opacity="0.75"
      />

      {/* Face Verified Badge */}
      <rect
        x="356"
        y="232"
        width="118"
        height="18"
        rx="9"
        fill={palette.successBg}
      />
      <circle cx="369" cy="241" r="4" fill={palette.success} />
      <rect
        x="380"
        y="237"
        width="80"
        height="8"
        rx="4"
        fill={palette.success}
      />

      {/* Floating Audio & Integrity Card */}
      <rect
        x="294"
        y="280"
        width="210"
        height="76"
        rx="14"
        fill={palette.panelBg}
        stroke={palette.panelBorder}
        strokeWidth="2"
      />

      {/* Shield Icon Circle */}
      <circle cx="326" cy="318" r="18" fill={palette.accentBg} />
      <path
        d="M326 307 L335 311 V318 C335 324 331 328 326 330 C321 328 317 324 317 318 V311 Z"
        fill="url(#ppGradPrimary)"
      />
      <path
        d="M322.5 318.5 L325 321 L330 315.5"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Audio Equalizer Bars (Noise Monitoring) */}
      <rect x="358" y="314" width="5" height="16" rx="2.5" fill={palette.accent} />
      <rect x="367" y="306" width="5" height="24" rx="2.5" fill={palette.accentBright} />
      <rect x="376" y="311" width="5" height="19" rx="2.5" fill={palette.accent} />
      <rect x="385" y="303" width="5" height="27" rx="2.5" fill={palette.success} />
      <rect x="394" y="312" width="5" height="18" rx="2.5" fill={palette.accentBright} />

      {/* Telemetry Text Placeholders */}
      <rect
        x="412"
        y="307"
        width="72"
        height="9"
        rx="4.5"
        fill={palette.textPrimary}
        opacity="0.85"
      />
      <rect
        x="412"
        y="323"
        width="54"
        height="8"
        rx="4"
        fill={palette.success}
        opacity="0.85"
      />
    </svg>
  );
}

export default function AuthLayout({ isDarkTheme, children }) {
  const navigate = useNavigate();
  const isDark =
    isDarkTheme !== undefined
      ? Boolean(isDarkTheme)
      : localStorage.getItem("theme") === "dark";

  return (
    <div
      className={`pp-auth-page ${
        isDark ? "pp-auth-page--dark" : "pp-auth-page--light"
      }`}
    >
      <div className="pp-auth-shell">
        <div className="pp-auth-illustration-panel">
          <div className="pp-auth-brand" onClick={() => navigate("/")}>
            <span className="pp-auth-brand-icon">
              <i className="pi pi-shield" />
            </span>
            <span>ProctorPulse</span>
          </div>
          <p className="pp-auth-tagline">
            AI-powered assessment integrity with real-time webcam, audio, and
            browser monitoring—built for fair online exams.
          </p>
          <div className="pp-auth-svg-wrap">
            <ProctoringIllustration isDark={isDark} />
          </div>
        </div>

        <div className="pp-auth-card">{children}</div>
      </div>
    </div>
  );
}
