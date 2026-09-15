import React, { useState } from "react";
import {
  Home,
  Users,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  AlertTriangle,
  Sparkles,
  Clipboard,
  Stethoscope,
  Leaf,
  FileCheck2,
  Printer,
  Share2,
  LogOut,
  Check,
} from "lucide-react";
import "./DoctorPage.css";

const QUEUE = [
  {
    uhid: "2026GM00001",
    name: "Ramesh Kumar",
    age: 62,
    gender: "Male",
    time: "10:00 AM",
    complaint: "Fever with cough since 5 days, feeling weak.",
    redFlag: false,
    status: "Waiting",
  },
  {
    uhid: "2026GM00002",
    name: "Priya Sharma",
    age: 29,
    gender: "Female",
    time: "10:30 AM",
    complaint: "Interested in Ayurvedic consultation for recurring indigestion.",
    redFlag: false,
    status: "Waiting",
    ayushInterest: true,
  },
  {
    uhid: "2026GM00003",
    name: "Vikram Singh",
    age: 45,
    gender: "Male",
    time: "10:45 AM",
    complaint: "Chest pain with breathlessness since this morning.",
    redFlag: true,
    status: "Waiting",
  },
];

const SMART_SUGGESTIONS = [
  "Ask about travel history (fever case)",
  "Consider dengue, malaria, viral fever",
  "Enquire about rashes / bleeding",
  "Check hydration status",
];

const NAMASTE_SUGGESTIONS = [
  { code: "SR11.z", label: "Jwara (Fever, unspecified)" },
  { code: "SR13.2", label: "Kasa (Cough)" },
  { code: "TM2 1A00", label: "ICD-11 TM2 — Fever pattern" },
];

const AGNI_OPTIONS = ["Manda", "Sama", "Tikshna", "Vishama"];
const KOSHTHA_OPTIONS = ["Mridu (soft)", "Madhya (moderate)", "Krura (hard)"];

export default function DoctorPage({ onLogout }) {
  const [view, setView] = useState("dashboard"); // dashboard | case | settings
  const [activeUhid, setActiveUhid] = useState(null);
  const [caseStep, setCaseStep] = useState(0);
  const [mode, setMode] = useState("Allopathy"); // Allopathy | AYUSH
  const [history, setHistory] = useState("");
  const [agni, setAgni] = useState(null);
  const [koshtha, setKoshtha] = useState(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [namasteCode, setNamasteCode] = useState(null);
  const [plan, setPlan] = useState("");
  const [toast, setToast] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const activePatient = QUEUE.find((p) => p.uhid === activeUhid);
  const caseSteps = ["Chief Complaint", "History", "AYUSH Assessment", "Diagnosis & Plan"];

  function openCase(uhid) {
    setActiveUhid(uhid);
    setCaseStep(0);
    setView("case");
  }

  function showToast(msg) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }

  function pushToAbdm() {
    showToast("FHIR R4 bundle generated — pushed to ABDM sandbox ✓");
  }

  function handleLogout() {
    setProfileOpen(false);
    if (onLogout) onLogout();
    else showToast("Logged out — connect this to your login page");
  }

  const stats = {
    total: QUEUE.length,
    redFlags: QUEUE.filter((p) => p.redFlag).length,
    ayush: QUEUE.filter((p) => p.ayushInterest).length,
  };

  return (
    <div className="dp-app">
      <aside className="dp-sidebar">
        <div className="dp-brand">
          <div className="dp-brand-mark">
            <Sparkles size={16} strokeWidth={2.5} />
          </div>
          <div>
            <div className="dp-brand-title">Patient Case Taking</div>
            <div className="dp-brand-sub">Doctor</div>
          </div>
        </div>

        <nav className="dp-nav">
          <button
            className={`dp-nav-item ${view === "dashboard" ? "active" : ""}`}
            onClick={() => setView("dashboard")}
          >
            <Home size={17} /> <span>Dashboard</span>
          </button>
          <button
            className={`dp-nav-item ${view === "case" ? "active" : ""}`}
            onClick={() => activeUhid && setView("case")}
          >
            <Users size={17} /> <span>Patient Queue</span>
          </button>
        </nav>

        <div className="dp-sidebar-footer">
          <button
            className={`dp-nav-item ${view === "settings" ? "active" : ""}`}
            onClick={() => setView("settings")}
          >
            <Settings size={17} /> <span>Settings</span>
          </button>
        </div>
      </aside>

      <div className="dp-main">
        <header className="dp-topbar">
          <div>
            <h1>
              {view === "dashboard" && "Dashboard"}
              {view === "case" && activePatient?.name}
              {view === "settings" && "Settings"}
            </h1>
            <p>
              {view === "case"
                ? `${activePatient?.uhid} · ${activePatient?.age} yrs · ${activePatient?.gender}`
                : "General Medicine, AIIA"}
            </p>
          </div>

          <div className="dp-topbar-right">
            <div className="dp-search">
              <Search size={15} />
              <input placeholder="Search patients by name / UHID..." />
            </div>
            <button className="dp-icon-btn">
              <Bell size={17} />
              {stats.redFlags > 0 && <span className="dp-badge">{stats.redFlags}</span>}
            </button>
            <div className="dp-popover-anchor">
              <div className="dp-profile" onClick={() => setProfileOpen((v) => !v)}>
                <div className="dp-avatar-sm">AS</div>
                <div>
                  <div className="dp-profile-name">Dr. Ananya Sharma</div>
                  <div className="dp-profile-role">General Medicine</div>
                </div>
                <ChevronDown size={15} />
              </div>
              {profileOpen && (
                <div className="dp-popover">
                  <button className="dp-popover-action" onClick={() => setView("settings")}>
                    <Settings size={14} /> Account settings
                  </button>
                  <button className="dp-popover-action danger" onClick={handleLogout}>
                    <LogOut size={14} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {profileOpen && <div className="dp-backdrop" onClick={() => setProfileOpen(false)} />}

        <main className="dp-content">
          {view === "dashboard" && (
            <>
              <section className="dp-stats-grid">
                <StatCard label="Patients in Queue" value={stats.total} icon={Users} tone="blue" />
                <StatCard label="Red-Flag Alerts" value={stats.redFlags} icon={AlertTriangle} tone="rose" />
                <StatCard label="AYUSH Requests" value={stats.ayush} icon={Leaf} tone="green" />
              </section>

              <section className="dp-panel">
                <div className="dp-panel-header">
                  <h2>Today's Queue</h2>
                </div>
                <div className="dp-queue-table">
                  <div className="dp-queue-head">
                    <div>Patient</div>
                    <div>Time</div>
                    <div>Chief complaint</div>
                    <div>Flag</div>
                    <div />
                  </div>
                  {QUEUE.map((p) => (
                    <div className="dp-queue-row" key={p.uhid}>
                      <div className="dp-queue-patient">
                        <span className="dp-avatar-xs">
                          {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </span>
                        <div>
                          <div className="dp-cell-name">{p.name}</div>
                          <div className="dp-cell-sub">
                            {p.uhid} · {p.age} yrs
                          </div>
                        </div>
                      </div>
                      <div className="dp-cell-muted">{p.time}</div>
                      <div className="dp-cell-muted dp-truncate">{p.complaint}</div>
                      <div>
                        {p.redFlag ? (
                          <span className="dp-flag-badge">
                            <AlertTriangle size={12} /> Urgent
                          </span>
                        ) : (
                          <span className="dp-flag-badge ok">Routine</span>
                        )}
                      </div>
                      <div>
                        <button className="dp-open-btn" onClick={() => openCase(p.uhid)}>
                          Open case
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {view === "case" && activePatient && (
            <div className="dp-case-layout">
              <div className="dp-case-main">
                {activePatient.redFlag && (
                  <div className="dp-redflag-banner">
                    <AlertTriangle size={16} />
                    Deterministic red-flag rule triggered: chest pain + breathlessness. Confirm
                    emergency protocol before proceeding.
                  </div>
                )}

                <div className="dp-case-tabs">
                  {caseSteps.map((s, i) => (
                    <button
                      key={s}
                      className={`dp-case-tab ${caseStep === i ? "active" : ""} ${caseStep > i ? "done" : ""}`}
                      onClick={() => setCaseStep(i)}
                    >
                      <span className="dp-case-tab-index">{caseStep > i ? <Check size={12} /> : i + 1}</span>
                      {s}
                    </button>
                  ))}
                </div>

                <div className="dp-panel">
                  {caseStep === 0 && (
                    <>
                      <div className="dp-panel-header">
                        <h2>Chief Complaint</h2>
                      </div>
                      <p className="dp-source-note">Captured at kiosk intake — edit as needed.</p>
                      <textarea
                        className="dp-textarea"
                        value={activePatient.complaint}
                        readOnly={false}
                        onChange={() => {}}
                      />
                    </>
                  )}

                  {caseStep === 1 && (
                    <>
                      <div className="dp-panel-header">
                        <h2>History of Present Illness</h2>
                      </div>
                      <textarea
                        className="dp-textarea"
                        placeholder="Onset, progression, associated symptoms..."
                        value={history}
                        onChange={(e) => setHistory(e.target.value)}
                      />
                    </>
                  )}

                  {caseStep === 2 && (
                    <>
                      <div className="dp-panel-header">
                        <h2>Assessment Mode</h2>
                        <div className="dp-mode-toggle">
                          {["Allopathy", "AYUSH"].map((m) => (
                            <button
                              key={m}
                              className={`dp-mode-btn ${mode === m ? "active" : ""}`}
                              onClick={() => setMode(m)}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>

                      {mode === "AYUSH" ? (
                        <div className="dp-ayush-block">
                          <div className="dp-field-block">
                            <label>Prakriti (from kiosk self-assessment)</label>
                            <div className="dp-readonly-chip">
                              {activePatient.ayushInterest ? "Pitta-Kapha" : "Not captured"}
                            </div>
                          </div>
                          <div className="dp-field-block">
                            <label>Agni (digestive fire)</label>
                            <div className="dp-chip-row">
                              {AGNI_OPTIONS.map((o) => (
                                <button
                                  key={o}
                                  className={`dp-chip ${agni === o ? "selected" : ""}`}
                                  onClick={() => setAgni(o)}
                                >
                                  {o}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="dp-field-block">
                            <label>Koshtha (bowel type)</label>
                            <div className="dp-chip-row">
                              {KOSHTHA_OPTIONS.map((o) => (
                                <button
                                  key={o}
                                  className={`dp-chip ${koshtha === o ? "selected" : ""}`}
                                  onClick={() => setKoshtha(o)}
                                >
                                  {o}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="dp-source-note">
                          Standard allopathic examination — switch to AYUSH to record Dashavidha
                          Pariksha parameters.
                        </p>
                      )}
                    </>
                  )}

                  {caseStep === 3 && (
                    <>
                      <div className="dp-panel-header">
                        <h2>Provisional Diagnosis &amp; Plan</h2>
                      </div>
                      <div className="dp-field-block">
                        <label>Diagnosis</label>
                        <textarea
                          className="dp-textarea dp-textarea-sm"
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                          placeholder="Type, or pick a NAMASTE/ICD-11-coded suggestion below"
                        />
                      </div>
                      <div className="dp-field-block">
                        <label>NAMASTE / ICD-11 TM2 suggestions</label>
                        <div className="dp-chip-row">
                          {NAMASTE_SUGGESTIONS.map((n) => (
                            <button
                              key={n.code}
                              className={`dp-chip ${namasteCode === n.code ? "selected" : ""}`}
                              onClick={() => {
                                setNamasteCode(n.code);
                                setDiagnosis((d) => (d ? d : n.label));
                              }}
                            >
                              {n.code} — {n.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="dp-field-block">
                        <label>Plan</label>
                        <textarea
                          className="dp-textarea dp-textarea-sm"
                          value={plan}
                          onChange={(e) => setPlan(e.target.value)}
                          placeholder="Medication, investigations, follow-up..."
                        />
                      </div>
                      <button className="dp-primary-btn" onClick={pushToAbdm}>
                        <FileCheck2 size={15} /> Confirm &amp; push to ABDM (sandbox)
                      </button>
                    </>
                  )}
                </div>

                <div className="dp-case-nav">
                  <button
                    className="dp-ghost-btn"
                    disabled={caseStep === 0}
                    onClick={() => setCaseStep((s) => Math.max(0, s - 1))}
                  >
                    <ChevronLeft size={15} /> Back
                  </button>
                  <button
                    className="dp-primary-btn"
                    onClick={() => setCaseStep((s) => Math.min(caseSteps.length - 1, s + 1))}
                    disabled={caseStep === caseSteps.length - 1}
                  >
                    Next
                  </button>
                </div>
              </div>

              <aside className="dp-ai-panel">
                <div className="dp-panel dp-ai-card">
                  <div className="dp-ai-header">
                    <Sparkles size={16} />
                    <h3>AI Clinical Assistant</h3>
                    <span className="dp-online-dot" />
                  </div>
                  <div className="dp-suggestion-list">
                    {SMART_SUGGESTIONS.map((s) => (
                      <div className="dp-suggestion-item" key={s}>
                        <Check size={12} /> {s}
                      </div>
                    ))}
                  </div>
                  <p className="dp-ai-footnote">Powered by AI · For decision support only</p>
                </div>

                {activePatient.redFlag && (
                  <div className="dp-panel dp-redflag-card">
                    <AlertTriangle size={16} />
                    <div>
                      <div className="dp-redflag-title">High-risk combination</div>
                      <div className="dp-redflag-desc">Consider immediate evaluation</div>
                    </div>
                  </div>
                )}

                <div className="dp-panel">
                  <div className="dp-panel-header">
                    <h3 style={{ margin: 0, fontSize: "13px" }}>Live Case Summary</h3>
                  </div>
                  <div className="dp-summary-mini">
                    <div>
                      <Clipboard size={13} /> {activePatient.complaint}
                    </div>
                    {history && (
                      <div>
                        <Stethoscope size={13} /> {history}
                      </div>
                    )}
                    {mode === "AYUSH" && (agni || koshtha) && (
                      <div>
                        <Leaf size={13} /> Agni: {agni || "—"}, Koshtha: {koshtha || "—"}
                      </div>
                    )}
                    {diagnosis && (
                      <div>
                        <FileCheck2 size={13} /> {diagnosis}
                      </div>
                    )}
                  </div>
                </div>

                <div className="dp-panel">
                  <div className="dp-panel-header">
                    <h3 style={{ margin: 0, fontSize: "13px" }}>Quick Actions</h3>
                  </div>
                  <div className="dp-quick-grid">
                    <button className="dp-quick-btn" onClick={pushToAbdm}>
                      <FileCheck2 size={16} /> Push to ABDM
                    </button>
                    <button className="dp-quick-btn" onClick={() => showToast("Case sheet sent to printer")}>
                      <Printer size={16} /> Print
                    </button>
                    <button className="dp-quick-btn" onClick={() => showToast("Share / refer link copied")}>
                      <Share2 size={16} /> Share / Refer
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {view === "settings" && (
            <section className="dp-panel" style={{ maxWidth: 480 }}>
              <div className="dp-panel-header">
                <h2>Session</h2>
              </div>
              <p className="dp-source-note" style={{ marginBottom: 16 }}>
                Signing out will end this session on this device and return to the login page.
              </p>
              <button className="dp-danger-btn" onClick={handleLogout}>
                <LogOut size={15} /> Log out
              </button>
            </section>
          )}
        </main>
      </div>

      {toast && <div className="dp-toast">{toast}</div>}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className={`dp-stat-card tone-${tone}`}>
      <div className="dp-stat-icon">
        <Icon size={18} />
      </div>
      <div>
        <div className="dp-stat-value">{value}</div>
        <div className="dp-stat-label">{label}</div>
      </div>
    </div>
  );
}
