import React, { useState, useMemo } from "react";
import {
  Home,
  UserPlus,
  CalendarPlus,
  ClipboardList,
  CreditCard,
  Search,
  Bell,
  ChevronDown,
  Activity,
  X,
  Check,
  Clock,
  Stethoscope,
  Settings,
  Phone,
  MapPin,
  Droplet,
  User,
  LogOut,
  Mail,
  AlertTriangle,
  Wrench,
  UserX,
  Plus,
} from "lucide-react";
import "./ReceptionistPage.css";

/* -------------------------------------------------------------------------
   MOCK REFERENCE DATA
   In production, DOCTORS and the initial PATIENTS/APPOINTMENTS arrays
   should come from your API layer. They are seeded here so the page is
   fully interactive on its own.
   ------------------------------------------------------------------------- */

const DOCTORS = [
  { id: "D1", name: "Dr. Ananya Sharma", dept: "General Medicine" },
  { id: "D2", name: "Dr. Rajeev Nair", dept: "Cardiology" },
  { id: "D3", name: "Dr. Meera Iyer", dept: "Pediatrics" },
  { id: "D4", name: "Dr. Karan Malhotra", dept: "Orthopedics" },
];

const INITIAL_PATIENTS = [
  {
    uhid: "2026GM00001",
    name: "Ramesh Kumar",
    age: 62,
    gender: "Male",
    phone: "98765 43210",
    address: "Model Town, Phagwara",
    bloodGroup: "B+",
    registeredOn: "05 Sep 2026",
  },
  {
    uhid: "2026GM00002",
    name: "Priya Sharma",
    age: 29,
    gender: "Female",
    phone: "91234 56780",
    address: "Sector 14, Phagwara",
    bloodGroup: "O+",
    registeredOn: "06 Sep 2026",
  },
  {
    uhid: "2026GM00003",
    name: "Vikram Singh",
    age: 45,
    gender: "Male",
    phone: "99887 65432",
    address: "Jalandhar Road, Phagwara",
    bloodGroup: "A+",
    registeredOn: "07 Sep 2026",
  },
];

const INITIAL_APPOINTMENTS = [
  {
    id: "A1",
    uhid: "2026GM00001",
    patientName: "Ramesh Kumar",
    age: 62,
    gender: "Male",
    doctorId: "D1",
    time: "10:00 AM",
    reason: "Fever with cough since 5 days",
    status: "Waiting",
    payment: "Pending",
    vitals: null,
  },
  {
    id: "A2",
    uhid: "2026GM00002",
    patientName: "Priya Sharma",
    age: 29,
    gender: "Female",
    doctorId: "D3",
    time: "10:30 AM",
    reason: "Routine child immunization follow-up",
    status: "Waiting",
    payment: "Paid",
    vitals: { bp: "118/76", pulse: "82", temp: "98.4", spo2: "99", height: "162", weight: "58" },
  },
];

const TABS = [
  { key: "dashboard", label: "Dashboard", icon: Home },
  { key: "register", label: "Register Patient", icon: UserPlus },
  { key: "book", label: "Book Appointment", icon: CalendarPlus },
  { key: "queue", label: "Appointments", icon: ClipboardList },
];

const NOTIFICATIONS = [
  {
    id: "N1",
    type: "emergency",
    title: "Emergency: trauma case incoming",
    desc: "Ambulance ETA 8 minutes — Bay 2 requested to be kept ready.",
    time: "5 min ago",
  },
  {
    id: "N2",
    type: "leave",
    title: "Dr. Karan Malhotra on leave",
    desc: "Orthopedics — out today and tomorrow. Reassign or reschedule his bookings.",
    time: "32 min ago",
  },
  {
    id: "N3",
    type: "facility",
    title: "X-ray machine down for maintenance",
    desc: "Radiology — expected back online by 4:00 PM today.",
    time: "1 hr ago",
  },
  {
    id: "N4",
    type: "facility",
    title: "Oxygen supply running low — Ward B",
    desc: "Facilities team has been notified, restock expected shortly.",
    time: "2 hr ago",
  },
  {
    id: "N5",
    type: "leave",
    title: "Dr. Meera Iyer — half day",
    desc: "Pediatrics — available only until 1:00 PM today.",
    time: "Yesterday",
  },
];

const NOTIF_ICON = { emergency: AlertTriangle, leave: UserX, facility: Wrench };
const NOTIF_TONE = { emergency: "rose", leave: "amber", facility: "blue" };

const emptyRegisterForm = {
  name: "",
  age: "",
  gender: "Male",
  phone: "",
  address: "",
  bloodGroup: "",
};

function doctorName(doctorId) {
  const d = DOCTORS.find((doc) => doc.id === doctorId);
  return d ? d.name : "Unassigned";
}

function doctorDept(doctorId) {
  const d = DOCTORS.find((doc) => doc.id === doctorId);
  return d ? d.dept : "";
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function computeBmi(heightCm, weightKg) {
  const h = parseFloat(heightCm);
  const w = parseFloat(weightKg);
  if (!h || !w) return "";
  const m = h / 100;
  return (w / (m * m)).toFixed(1);
}

export default function ReceptionistPage({ onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [toast, setToast] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const receptionist = {
    name: "Riya Suri",
    role: "Receptionist",
    email: "riya.suri@sih-hospital.in",
    phone: "98765 11220",
  };

  function handleLogout() {
    setProfileOpen(false);
    if (onLogout) {
      // In your real app, pass onLogout={() => navigate("/login")}
      // (from react-router-dom's useNavigate) down to this component.
      onLogout();
    } else {
      showToast("Logged out — connect this button to your login page");
    }
  }

  /* ---------------- Registration ---------------- */
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm);
  const [lastRegistered, setLastRegistered] = useState(null);

  function handleRegisterSubmit(e) {
    e.preventDefault();
    if (!registerForm.name || !registerForm.age || !registerForm.phone) return;

    const year = new Date().getFullYear();
    const seq = String(patients.length + 1).padStart(5, "0");
    const uhid = `${year}GM${seq}`;

    const newPatient = {
      uhid,
      name: registerForm.name.trim(),
      age: registerForm.age,
      gender: registerForm.gender,
      phone: registerForm.phone.trim(),
      address: registerForm.address.trim(),
      bloodGroup: registerForm.bloodGroup,
      registeredOn: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setPatients((prev) => [newPatient, ...prev]);
    setLastRegistered(newPatient);
    setRegisterForm(emptyRegisterForm);
    showToast(`Patient registered — UHID ${uhid}`);
  }

  /* ---------------- Book appointment ---------------- */
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [bookForm, setBookForm] = useState({
    doctorId: DOCTORS[0].id,
    time: "",
    reason: "",
  });

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return patients.filter(
      (p) => p.name.toLowerCase().includes(q) || p.uhid.toLowerCase().includes(q)
    );
  }, [searchQuery, patients]);

  function selectPatientForBooking(patient) {
    setSelectedPatient(patient);
    setSearchQuery(`${patient.name} · ${patient.uhid}`);
  }

  function handleBookAppointment(e) {
    e.preventDefault();
    if (!selectedPatient || !bookForm.time || !bookForm.reason) return;

    const newAppointment = {
      id: `A${appointments.length + 1}-${Date.now()}`,
      uhid: selectedPatient.uhid,
      patientName: selectedPatient.name,
      age: selectedPatient.age,
      gender: selectedPatient.gender,
      doctorId: bookForm.doctorId,
      time: bookForm.time,
      reason: bookForm.reason.trim(),
      status: "Waiting",
      payment: "Pending",
      vitals: null,
    };

    setAppointments((prev) => [...prev, newAppointment]);
    showToast(`Added to ${doctorName(bookForm.doctorId)}'s queue at ${bookForm.time}`);

    setSelectedPatient(null);
    setSearchQuery("");
    setBookForm({ doctorId: DOCTORS[0].id, time: "", reason: "" });
  }

  /* ---------------- Appointments / vitals / payment ---------------- */
  const [vitalsTargetId, setVitalsTargetId] = useState(null);
  const [vitalsForm, setVitalsForm] = useState({
    bp: "",
    pulse: "",
    temp: "",
    spo2: "",
    height: "",
    weight: "",
  });

  function openVitals(appointment) {
    setVitalsTargetId(appointment.id);
    setVitalsForm(
      appointment.vitals || { bp: "", pulse: "", temp: "", spo2: "", height: "", weight: "" }
    );
  }

  function saveVitals() {
    setAppointments((prev) =>
      prev.map((a) => (a.id === vitalsTargetId ? { ...a, vitals: vitalsForm } : a))
    );
    showToast("Vitals saved");
    setVitalsTargetId(null);
  }

  function togglePayment(appointmentId) {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? { ...a, payment: a.payment === "Paid" ? "Pending" : "Paid" }
          : a
      )
    );
  }

  function showToast(message) {
    setToast(message);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 2600);
  }

  /* ---------------- Derived stats ---------------- */
  const todayCount = appointments.length;
  const pendingPayments = appointments.filter((a) => a.payment === "Pending").length;
  const newRegistrations = patients.length;
  const waitingCount = appointments.filter((a) => a.status === "Waiting").length;

  return (
    <div className="rp-app">
      {/* ---------------- Sidebar ---------------- */}
      <aside className="rp-sidebar">
        <div className="rp-brand">
          <div className="rp-brand-mark">
            <Plus size={20} strokeWidth={4} strokeLinecap="round" />
          </div>
          <div>
            <div className="rp-brand-title">Patient Case Taking</div>
            <div className="rp-brand-sub">Receptionist</div>
          </div>
        </div>

        <nav className="rp-nav">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                className={`rp-nav-item ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon size={17} strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="rp-sidebar-footer">
          <button
            className={`rp-nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            <Settings size={17} strokeWidth={2} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* ---------------- Main ---------------- */}
      <div className="rp-main">
        <header className="rp-topbar">
          <div>
            <h1>{TABS.find((t) => t.key === activeTab)?.label || "Settings"}</h1>
            <p>Front-desk operations for today, 8 Sep 2026</p>
          </div>

          <div className="rp-topbar-right">
            <div className="rp-search">
              <Search size={15} />
              <input placeholder="Search patients by name / UHID..." />
            </div>

            <div className="rp-popover-anchor">
              <button
                className="rp-icon-btn"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
              >
                <Bell size={17} />
                <span className="rp-badge">{NOTIFICATIONS.length}</span>
              </button>

              {notifOpen && (
                <div className="rp-popover rp-notif-popover">
                  <div className="rp-popover-header">
                    <h3>Notifications</h3>
                    <span className="rp-count-chip">{NOTIFICATIONS.length} new</span>
                  </div>
                  <div className="rp-notif-list">
                    {NOTIFICATIONS.map((n) => {
                      const Icon = NOTIF_ICON[n.type];
                      return (
                        <div className="rp-notif-item" key={n.id}>
                          <span className={`rp-notif-icon tone-${NOTIF_TONE[n.type]}`}>
                            <Icon size={14} />
                          </span>
                          <div className="rp-notif-body">
                            <div className="rp-notif-title">{n.title}</div>
                            <div className="rp-notif-desc">{n.desc}</div>
                            <div className="rp-notif-time">{n.time}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="rp-popover-anchor">
              <div
                className="rp-profile"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
              >
                <div className="rp-avatar-sm">RS</div>
                <div>
                  <div className="rp-profile-name">{receptionist.name}</div>
                  <div className="rp-profile-role">{receptionist.role}</div>
                </div>
                <ChevronDown size={15} />
              </div>

              {profileOpen && (
                <div className="rp-popover rp-profile-popover">
                  <div className="rp-profile-popover-header">
                    <div className="rp-avatar-lg">RS</div>
                    <div className="rp-id-name">{receptionist.name}</div>
                    <div className="rp-role-tag">{receptionist.role}</div>
                  </div>
                  <div className="rp-id-detail">
                    <Mail size={13} /> {receptionist.email}
                  </div>
                  <div className="rp-id-detail">
                    <Phone size={13} /> {receptionist.phone}
                  </div>
                  <div className="rp-popover-divider" />
                  <button
                    className="rp-popover-action"
                    onClick={() => {
                      setActiveTab("settings");
                      setProfileOpen(false);
                    }}
                  >
                    <Settings size={14} /> Account settings
                  </button>
                  <button className="rp-popover-action danger" onClick={handleLogout}>
                    <LogOut size={14} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {(notifOpen || profileOpen) && (
          <div
            className="rp-popover-backdrop"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen(false);
            }}
          />
        )}

        <main className="rp-content">
          {activeTab === "dashboard" && (
            <DashboardView
              stats={{ todayCount, pendingPayments, newRegistrations, waitingCount }}
              appointments={appointments}
              onGoTo={setActiveTab}
              onTogglePayment={togglePayment}
              onOpenVitals={openVitals}
            />
          )}

          {activeTab === "register" && (
            <RegisterView
              form={registerForm}
              setForm={setRegisterForm}
              onSubmit={handleRegisterSubmit}
              lastRegistered={lastRegistered}
              onGoToBooking={() => setActiveTab("book")}
            />
          )}

          {activeTab === "book" && (
            <BookAppointmentView
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              searchResults={searchResults}
              selectedPatient={selectedPatient}
              onSelectPatient={selectPatientForBooking}
              onClearSelection={() => {
                setSelectedPatient(null);
                setSearchQuery("");
              }}
              bookForm={bookForm}
              setBookForm={setBookForm}
              onSubmit={handleBookAppointment}
            />
          )}

          {activeTab === "queue" && (
            <QueueView
              appointments={appointments}
              onTogglePayment={togglePayment}
              onOpenVitals={openVitals}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView receptionist={receptionist} onLogout={handleLogout} />
          )}
        </main>
      </div>

      {/* ---------------- Vitals modal ---------------- */}
      {vitalsTargetId && (
        <VitalsModal
          form={vitalsForm}
          setForm={setVitalsForm}
          onClose={() => setVitalsTargetId(null)}
          onSave={saveVitals}
          appointment={appointments.find((a) => a.id === vitalsTargetId)}
        />
      )}

      {toast && <div className="rp-toast">{toast}</div>}
    </div>
  );
}

/* =========================================================================
   DASHBOARD VIEW
   ========================================================================= */

function DashboardView({ stats, appointments, onGoTo, onTogglePayment, onOpenVitals }) {
  const upcoming = appointments.slice(0, 5);

  return (
    <>
      <section className="rp-stats-grid">
        <StatCard label="Today's Appointments" value={stats.todayCount} icon={ClipboardList} tone="blue" />
        <StatCard label="New Registrations" value={stats.newRegistrations} icon={UserPlus} tone="violet" />
        <StatCard label="Waiting in Queue" value={stats.waitingCount} icon={Clock} tone="amber" />
        <StatCard label="Pending Payments" value={stats.pendingPayments} icon={CreditCard} tone="rose" />
      </section>

      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Today's Appointments</h2>
          <button className="rp-link-btn" onClick={() => onGoTo("queue")}>
            View all
          </button>
        </div>

        <div className="rp-mini-table">
          <div className="rp-mini-row rp-mini-head">
            <span>Patient</span>
            <span>Doctor</span>
            <span>Time</span>
            <span>Status</span>
            <span>Payment</span>
            <span>Vitals</span>
          </div>
          {upcoming.map((a) => (
            <div className="rp-mini-row" key={a.id}>
              <span className="rp-mini-patient">
                <span className="rp-avatar-xs">{initials(a.patientName)}</span>
                {a.patientName}
              </span>
              <span>{doctorName(a.doctorId)}</span>
              <span>{a.time}</span>
              <span>
                <StatusPill status={a.status} />
              </span>
              <span>
                <PaymentPill payment={a.payment} onClick={() => onTogglePayment(a.id)} />
              </span>
              <span>
                <button className="rp-vitals-btn" onClick={() => onOpenVitals(a)}>
                  <Activity size={13} />
                  {a.vitals ? "Edit" : "Add"}
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rp-quick-actions">
        <QuickAction icon={UserPlus} label="Register Patient" onClick={() => onGoTo("register")} />
        <QuickAction icon={CalendarPlus} label="Book Appointment" onClick={() => onGoTo("book")} />
        <QuickAction icon={ClipboardList} label="View Queue" onClick={() => onGoTo("queue")} />
        <QuickAction icon={CreditCard} label="Payments" onClick={() => onGoTo("queue")} />
      </section>
    </>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className={`rp-stat-card tone-${tone}`}>
      <div className="rp-stat-icon">
        <Icon size={18} />
      </div>
      <div>
        <div className="rp-stat-value">{value}</div>
        <div className="rp-stat-label">{label}</div>
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <button className="rp-quick-action" onClick={onClick}>
      <Icon size={19} />
      <span>{label}</span>
    </button>
  );
}

/* =========================================================================
   REGISTER VIEW
   ========================================================================= */

function RegisterView({ form, setForm, onSubmit, lastRegistered, onGoToBooking }) {
  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  return (
    <div className="rp-two-col">
      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Register a New Patient</h2>
        </div>

        <form className="rp-form" onSubmit={onSubmit}>
          <div className="rp-field">
            <label>Full name</label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g., Sunita Devi"
              required
            />
          </div>

          <div className="rp-field-row">
            <div className="rp-field">
              <label>Age</label>
              <input
                type="number"
                min="0"
                value={form.age}
                onChange={(e) => update("age", e.target.value)}
                placeholder="Years"
                required
              />
            </div>
            <div className="rp-field">
              <label>Gender</label>
              <select value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="rp-field">
              <label>Blood group</label>
              <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
                <option value="">Unknown</option>
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="rp-field">
            <label>Phone number</label>
            <input
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="10-digit mobile number"
              required
            />
          </div>

          <div className="rp-field">
            <label>Address</label>
            <input
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="City / locality"
            />
          </div>

          <div className="rp-form-actions">
            <button type="submit" className="rp-primary-btn">
              Register patient
            </button>
          </div>
        </form>
      </section>

      <section className="rp-panel rp-id-panel">
        <div className="rp-panel-header">
          <h2>Generated ID</h2>
        </div>

        {lastRegistered ? (
          <div className="rp-id-card">
            <div className="rp-avatar-lg">{initials(lastRegistered.name)}</div>
            <div className="rp-id-name">{lastRegistered.name}</div>
            <div className="rp-id-uhid">{lastRegistered.uhid}</div>
            <div className="rp-id-meta">
              {lastRegistered.age} yrs · {lastRegistered.gender}
            </div>
            <div className="rp-id-detail">
              <Phone size={13} /> {lastRegistered.phone || "—"}
            </div>
            <div className="rp-id-detail">
              <MapPin size={13} /> {lastRegistered.address || "—"}
            </div>
            <div className="rp-id-detail">
              <Droplet size={13} /> {lastRegistered.bloodGroup || "Unknown"}
            </div>
            <button className="rp-primary-btn rp-id-cta" onClick={onGoToBooking}>
              Book an appointment for {lastRegistered.name.split(" ")[0]}
            </button>
          </div>
        ) : (
          <div className="rp-empty">
            <User size={28} />
            <p>Every registered patient gets a unique UHID here, ready to use for booking.</p>
          </div>
        )}
      </section>
    </div>
  );
}

/* =========================================================================
   SETTINGS VIEW
   ========================================================================= */

function SettingsView({ receptionist, onLogout }) {
  return (
    <div className="rp-two-col">
      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Account</h2>
        </div>

        <div className="rp-settings-account">
          <div className="rp-avatar-lg">RS</div>
          <div>
            <div className="rp-id-name">{receptionist.name}</div>
            <div className="rp-role-tag">{receptionist.role}</div>
          </div>
        </div>

        <div className="rp-field">
          <label>Full name</label>
          <input defaultValue={receptionist.name} />
        </div>
        <div className="rp-field">
          <label>Email</label>
          <input defaultValue={receptionist.email} />
        </div>
        <div className="rp-field">
          <label>Phone</label>
          <input defaultValue={receptionist.phone} />
        </div>
        <p className="rp-hint">
          These fields are placeholders — connect them to your user profile API when it's ready.
        </p>
      </section>

      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Session</h2>
        </div>
        <p className="rp-hint" style={{ marginBottom: 16 }}>
          Signing out will end this session on this device and return to the login page.
        </p>
        <button className="rp-danger-btn" onClick={onLogout}>
          <LogOut size={15} />
          Log out
        </button>
      </section>
    </div>
  );
}

/* =========================================================================
   BOOK APPOINTMENT VIEW
   ========================================================================= */

function BookAppointmentView({
  searchQuery,
  setSearchQuery,
  searchResults,
  selectedPatient,
  onSelectPatient,
  onClearSelection,
  bookForm,
  setBookForm,
  onSubmit,
}) {
  return (
    <div className="rp-two-col">
      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Find Patient</h2>
        </div>

        <div className="rp-field">
          <label>Search by name or UHID</label>
          <div className="rp-search rp-search-block">
            <Search size={15} />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (selectedPatient) onClearSelection();
              }}
              placeholder="Type patient name or UHID..."
            />
          </div>

          {!selectedPatient && searchResults.length > 0 && (
            <div className="rp-suggestions">
              {searchResults.map((p) => (
                <button key={p.uhid} className="rp-suggestion-row" onClick={() => onSelectPatient(p)}>
                  <span className="rp-avatar-xs">{initials(p.name)}</span>
                  <span className="rp-suggestion-name">{p.name}</span>
                  <span className="rp-suggestion-uhid">{p.uhid}</span>
                </button>
              ))}
            </div>
          )}

          {!selectedPatient && searchQuery && searchResults.length === 0 && (
            <p className="rp-hint">No matching patient. Register them first.</p>
          )}
        </div>

        {selectedPatient && (
          <div className="rp-patient-fetched">
            <div className="rp-avatar-lg">{initials(selectedPatient.name)}</div>
            <div className="rp-patient-fetched-info">
              <div className="rp-id-name">{selectedPatient.name}</div>
              <div className="rp-id-meta">
                {selectedPatient.uhid} · {selectedPatient.age} yrs · {selectedPatient.gender}
              </div>
              <div className="rp-id-detail">
                <Phone size={13} /> {selectedPatient.phone || "—"}
              </div>
            </div>
            <button className="rp-icon-btn" onClick={onClearSelection}>
              <X size={15} />
            </button>
          </div>
        )}
      </section>

      <section className="rp-panel">
        <div className="rp-panel-header">
          <h2>Appointment Details</h2>
        </div>

        <form className="rp-form" onSubmit={onSubmit}>
          <div className="rp-field-row">
            <div className="rp-field">
              <label>Doctor</label>
              <select
                value={bookForm.doctorId}
                onChange={(e) => setBookForm((f) => ({ ...f, doctorId: e.target.value }))}
              >
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.dept}
                  </option>
                ))}
              </select>
            </div>
            <div className="rp-field">
              <label>Time slot</label>
              <input
                type="time"
                value={bookForm.time}
                onChange={(e) => setBookForm((f) => ({ ...f, time: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="rp-field">
            <label>Reason for visit</label>
            <input
              value={bookForm.reason}
              onChange={(e) => setBookForm((f) => ({ ...f, reason: e.target.value }))}
              placeholder="e.g., Follow-up, fever, routine checkup"
              required
            />
          </div>

          <div className="rp-form-actions">
            <button type="submit" className="rp-primary-btn" disabled={!selectedPatient}>
              Book &amp; add to doctor's queue
            </button>
          </div>
          {!selectedPatient && <p className="rp-hint">Select a patient on the left first.</p>}
        </form>
      </section>
    </div>
  );
}

/* =========================================================================
   QUEUE / APPOINTMENTS VIEW
   ========================================================================= */

function QueueView({ appointments, onTogglePayment, onOpenVitals }) {
  return (
    <section className="rp-panel">
      <div className="rp-panel-header">
        <h2>Today's Appointments &amp; Payments</h2>
        <span className="rp-count-chip">{appointments.length} total</span>
      </div>

      <div className="rp-table-wrapper">
        <div className="rp-table-header">
          <div>Patient</div>
          <div>UHID</div>
          <div>Doctor</div>
          <div>Time</div>
          <div>Status</div>
          <div>Vitals</div>
          <div>Payment</div>
        </div>

        {appointments.map((a) => (
          <div className="rp-table-row" key={a.id}>
            <div className="rp-cell-patient">
              <span className="rp-avatar-xs">{initials(a.patientName)}</span>
              <div>
                <div className="rp-cell-name">{a.patientName}</div>
                <div className="rp-cell-sub">
                  {a.age} yrs · {a.gender}
                </div>
              </div>
            </div>
            <div className="rp-cell-muted">{a.uhid}</div>
            <div>
              <div className="rp-cell-name">{doctorName(a.doctorId)}</div>
              <div className="rp-cell-sub">{doctorDept(a.doctorId)}</div>
            </div>
            <div className="rp-cell-muted">{a.time}</div>
            <div>
              <StatusPill status={a.status} />
            </div>
            <div>
              <button className="rp-vitals-btn" onClick={() => onOpenVitals(a)}>
                <Activity size={13} />
                {a.vitals ? "View / Edit" : "Add vitals"}
              </button>
            </div>
            <div>
              <PaymentPill payment={a.payment} onClick={() => onTogglePayment(a.id)} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================================
   SHARED PIECES
   ========================================================================= */

function StatusPill({ status }) {
  return <span className={`rp-status-pill status-${status.replace(" ", "-").toLowerCase()}`}>{status}</span>;
}

function PaymentPill({ payment, onClick }) {
  const isPaid = payment === "Paid";
  return (
    <button className={`rp-payment-pill ${isPaid ? "paid" : "pending"}`} onClick={onClick}>
      {isPaid ? <Check size={12} /> : <Clock size={12} />}
      {payment}
    </button>
  );
}

function VitalsModal({ form, setForm, onClose, onSave, appointment }) {
  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  const bmi = computeBmi(form.height, form.weight);

  return (
    <div className="rp-modal-backdrop" onClick={onClose}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rp-modal-header">
          <div>
            <h3>Vitals</h3>
            <p>
              {appointment?.patientName} · {appointment?.uhid}
            </p>
          </div>
          <button className="rp-icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="rp-vitals-grid">
          <div className="rp-field">
            <label>Blood pressure</label>
            <input
              value={form.bp}
              onChange={(e) => update("bp", e.target.value)}
              placeholder="120/80"
            />
          </div>
          <div className="rp-field">
            <label>Pulse (bpm)</label>
            <input value={form.pulse} onChange={(e) => update("pulse", e.target.value)} placeholder="78" />
          </div>
          <div className="rp-field">
            <label>Temperature (°F)</label>
            <input value={form.temp} onChange={(e) => update("temp", e.target.value)} placeholder="98.6" />
          </div>
          <div className="rp-field">
            <label>SpO2 (%)</label>
            <input value={form.spo2} onChange={(e) => update("spo2", e.target.value)} placeholder="98" />
          </div>
          <div className="rp-field">
            <label>Height (cm)</label>
            <input value={form.height} onChange={(e) => update("height", e.target.value)} placeholder="170" />
          </div>
          <div className="rp-field">
            <label>Weight (kg)</label>
            <input value={form.weight} onChange={(e) => update("weight", e.target.value)} placeholder="65" />
          </div>
        </div>

        {bmi && (
          <div className="rp-bmi-note">
            <Stethoscope size={13} /> BMI: <strong>{bmi}</strong>
          </div>
        )}

        <div className="rp-modal-actions">
          <button className="rp-ghost-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="rp-primary-btn" onClick={onSave}>
            Save vitals
          </button>
        </div>
      </div>
    </div>
  );
}
