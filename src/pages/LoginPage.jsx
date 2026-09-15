import React, { useState } from "react";
import { Plus, Check, Lock, ChevronDown, Eye, EyeOff } from "lucide-react";
import "./LoginPage.css";

const ROLES = ["Doctor", "Receptionist", "Patient"];

const FEATURES = [
  { title: "Smart & Organized", desc: "Manage patient cases efficiently.", icon: Check },
  { title: "Secure & Private", desc: "Healthcare data stays protected.", icon: Lock },
];

/**
 * onNavigate(path) — called with "/doctor", "/receptionist" or "/patient"
 * after a successful sign-in. Wire this to react-router's useNavigate in
 * your App.jsx:  <LoginPage onNavigate={navigate} />
 * If omitted, this page just shows a toast so it still demos standalone.
 */
export default function LoginPage({ onNavigate }) {
  const [role, setRole] = useState("Doctor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [toast, setToast] = useState(null);

  function handleSignIn(e) {
    e.preventDefault();

    // TODO: replace with your real auth call. On success:
    localStorage.setItem("sih_role", role);
    localStorage.setItem("sih_email", email || `${role.toLowerCase()}@sih-hospital.in`);

    const path = `/${role.toLowerCase()}`;
    if (onNavigate) {
      onNavigate(path);
    } else {
      setToast(`Signed in as ${role} — would navigate to ${path}`);
      window.setTimeout(() => setToast(null), 2600);
    }
  }

  return (
    <div className="lp-page">
      <div className="lp-hero">
        <div className="lp-brand-mark">
          <Plus size={22} strokeWidth={4} strokeLinecap="round" />
        </div>
        <div className="lp-brand-wordmark">SIH</div>
        <h1>Patient Case Taking System</h1>
        <p className="lp-tagline">Smart, structured and patient-centric healthcare case management.</p>

        <div className="lp-features">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div className="lp-feature-row" key={f.title}>
                <span className="lp-feature-icon">
                  <Icon size={15} />
                </span>
                <div>
                  <div className="lp-feature-title">{f.title}</div>
                  <div className="lp-feature-desc">{f.desc}</div>
                </div>
              </div>
            );
          })}
          <div className="lp-feature-row">
            <span className="lp-feature-icon">
              <Plus size={14} />
            </span>
            <div>
              <div className="lp-feature-title">AI Assisted</div>
              <div className="lp-feature-desc">AI-powered clinical support.</div>
            </div>
          </div>
        </div>
      </div>

      <div className="lp-card-wrap">
        <form className="lp-card" onSubmit={handleSignIn}>
          <h2>Welcome back</h2>
          <p className="lp-card-sub">Sign in to continue to your healthcare workspace.</p>

          <div className="lp-field">
            <label>Login as</label>
            <div className="lp-select-wrap">
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <ChevronDown size={15} className="lp-select-caret" />
            </div>
          </div>

          <div className="lp-field">
            <label>Email / User ID</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email or user ID"
            />
          </div>

          <div className="lp-field">
            <div className="lp-field-label-row">
              <label>Password</label>
              <a href="#forgot" className="lp-link">
                Forgot password?
              </a>
            </div>
            <div className="lp-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="lp-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <label className="lp-remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>

          <button type="submit" className="lp-submit-btn">
            Sign In <span aria-hidden="true">→</span>
          </button>

          <p className="lp-secure-note">
            <Lock size={11} /> Your connection is secure and encrypted.
          </p>
        </form>
      </div>

      {toast && <div className="lp-toast">{toast}</div>}
    </div>
  );
}
