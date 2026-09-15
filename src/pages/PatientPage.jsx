import React, { useState, useMemo } from "react";
import {
  Plus,
  Mic,
  Check,
  ChevronRight,
  ChevronLeft,
  Volume2,
  ScanLine,
  AlertTriangle,
  Loader2,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import "./PatientPage.css";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
];

const COMPLAINT_CHIPS = [
  "Fever",
  "Cough",
  "Chest pain",
  "Breathlessness",
  "Headache",
  "Abdominal pain",
  "Body ache",
  "Vomiting",
];

// A tiny, deterministic rule layer — independent of any AI/LLM step.
// This is the "explainable red-flag safety layer" the report calls out
// as a judge-facing differentiator.
const RED_FLAG_COMBOS = [["Chest pain", "Breathlessness"], ["Vomiting", "Abdominal pain"]];

const PRAKRITI_OPTIONS = [
  { key: "Vata", desc: "Light frame, quick to move and think, tends to feel cold." },
  { key: "Pitta", desc: "Medium build, strong appetite and digestion, warm-bodied." },
  { key: "Kapha", desc: "Solid build, calm and steady, tends to feel heavy or slow." },
];

const STEPS = ["welcome", "consent", "identify", "complaint", "followup", "ayush", "documents", "review", "done"];

function isRedFlag(chips) {
  return RED_FLAG_COMBOS.some((combo) => combo.every((c) => chips.includes(c)));
}

export default function PatientPage({ onNavigate }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [language, setLanguage] = useState(null);
  const [consented, setConsented] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [uhidInput, setUhidInput] = useState("");
  const [complaintChips, setComplaintChips] = useState([]);
  const [complaintDetail, setComplaintDetail] = useState("");
  const [listening, setListening] = useState(false);
  const [followup, setFollowup] = useState({ onset: "", duration: "", severity: 5 });
  const [wantsAyush, setWantsAyush] = useState(null);
  const [prakriti, setPrakriti] = useState(null);
  const [scanState, setScanState] = useState("idle"); // idle | scanning | done
  const [ocrFields, setOcrFields] = useState(null);
  const [submittedUhid, setSubmittedUhid] = useState(null);

  const step = STEPS[stepIndex];
  const redFlag = useMemo(() => isRedFlag(complaintChips), [complaintChips]);

  function go(delta) {
    setStepIndex((i) => Math.max(0, Math.min(STEPS.length - 1, i + delta)));
  }

  function toggleChip(chip) {
    setComplaintChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]));
  }

  function simulateListening() {
    setListening(true);
    window.setTimeout(() => {
      setListening(false);
      setComplaintDetail((d) => d || "Fever with cough since 5 days, feeling weak.");
    }, 1800);
  }

  function simulateScan() {
    setScanState("scanning");
    window.setTimeout(() => {
      setOcrFields([
        { label: "Patient name", value: "Ramesh Kumar", confidence: 96 },
        { label: "Medicine", value: "Paracetamol 500mg", confidence: 91 },
        { label: "Dosage", value: "1-0-1 after food", confidence: 58 },
      ]);
      setScanState("done");
    }, 2000);
  }

  function updateOcrField(idx, value) {
    setOcrFields((prev) => prev.map((f, i) => (i === idx ? { ...f, value, confidence: 100 } : f)));
  }

  function handleSubmit() {
    const uhid = `2026GM${String(Math.floor(10000 + Math.random() * 89999))}`;
    setSubmittedUhid(uhid);
    setStepIndex(STEPS.indexOf("done"));
  }

  function restart() {
    setStepIndex(0);
    setLanguage(null);
    setConsented(false);
    setUhidInput("");
    setComplaintChips([]);
    setComplaintDetail("");
    setFollowup({ onset: "", duration: "", severity: 5 });
    setWantsAyush(null);
    setPrakriti(null);
    setScanState("idle");
    setOcrFields(null);
    setSubmittedUhid(null);
  }

  const progressSteps = STEPS.filter((s) => s !== "done");
  const progressIndex = progressSteps.indexOf(step);

  return (
    <div className="pp-page">
      <header className="pp-topbar">
        <div className="pp-brand">
          <span className="pp-brand-mark">
            <Plus size={18} strokeWidth={4} strokeLinecap="round" />
          </span>
          <span>SIH MediKiosk</span>
        </div>

        {step !== "welcome" && step !== "done" && (
          <div className="pp-progress">
            {progressSteps.map((s, i) => (
              <span key={s} className={`pp-progress-dot ${i <= progressIndex ? "filled" : ""}`} />
            ))}
          </div>
        )}

        <button
          className="pp-exit-btn"
          onClick={() => (onNavigate ? onNavigate("/login") : null)}
        >
          Exit
        </button>
      </header>

      {redFlag && step !== "welcome" && step !== "done" && (
        <div className="pp-redflag-banner">
          <AlertTriangle size={16} />
          This combination of symptoms may be urgent — please alert reception staff right away,
          you don't need to wait for the kiosk.
        </div>
      )}

      <main className="pp-content">
        {step === "welcome" && (
          <div className="pp-center-card">
            <div className="pp-hero-mark">
              <Plus size={30} strokeWidth={4} strokeLinecap="round" />
            </div>
            <h1>Welcome to MediKiosk</h1>
            <p>Please choose your preferred language to begin.</p>
            <div className="pp-lang-grid">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  className={`pp-lang-btn ${language === l.code ? "selected" : ""}`}
                  onClick={() => setLanguage(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <button className="pp-primary-btn pp-big" disabled={!language} onClick={() => go(1)}>
              Continue <ChevronRight size={18} />
            </button>
          </div>
        )}

        {step === "consent" && (
          <div className="pp-center-card">
            <h1>Before we begin</h1>
            <p>
              We'll ask about your symptoms and health history to help your doctor prepare. Your
              information is protected under the DPDP Act, 2023, and you can withdraw consent at
              any time from your patient record.
            </p>
            <button className="pp-audio-btn" onClick={() => setPlayingAudio((v) => !v)}>
              <Volume2 size={16} />
              {playingAudio ? "Playing consent explanation..." : "Play consent explanation"}
            </button>

            <label className="pp-consent-check">
              <input type="checkbox" checked={consented} onChange={(e) => setConsented(e.target.checked)} />
              I understand and consent to sharing this information with my doctor.
            </label>

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" disabled={!consented} onClick={() => go(1)}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "identify" && (
          <div className="pp-center-card">
            <h1>Who are you visiting us as today?</h1>
            <p>Enter your ABHA number or UHID if you've visited before.</p>
            <input
              className="pp-big-input"
              placeholder="ABHA number / UHID"
              value={uhidInput}
              onChange={(e) => setUhidInput(e.target.value)}
            />
            <button className="pp-link-btn-lg">First time here? Create ABHA with Aadhaar OTP</button>

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" onClick={() => go(1)}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "complaint" && (
          <div className="pp-center-card pp-wide">
            <h1>What brings you in today?</h1>
            <p>Tap what applies, or press the microphone to speak.</p>

            <div className="pp-chip-grid">
              {COMPLAINT_CHIPS.map((c) => (
                <button
                  key={c}
                  className={`pp-chip ${complaintChips.includes(c) ? "selected" : ""}`}
                  onClick={() => toggleChip(c)}
                >
                  {complaintChips.includes(c) && <Check size={13} />}
                  {c}
                </button>
              ))}
            </div>

            <div className="pp-mic-row">
              <button className={`pp-mic-btn ${listening ? "listening" : ""}`} onClick={simulateListening}>
                {listening ? <Loader2 size={22} className="pp-spin" /> : <Mic size={22} />}
              </button>
              <span>{listening ? "Listening..." : "Tap to speak"}</span>
            </div>

            <textarea
              className="pp-textarea"
              placeholder="Details will appear here, or type them yourself"
              value={complaintDetail}
              onChange={(e) => setComplaintDetail(e.target.value)}
            />

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button
                className="pp-primary-btn"
                disabled={complaintChips.length === 0 && !complaintDetail}
                onClick={() => go(1)}
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "followup" && (
          <div className="pp-center-card pp-wide">
            <h1>A few more details</h1>
            <p>These follow-up questions are chosen based on what you told us.</p>

            <div className="pp-followup-grid">
              <div className="pp-field-block">
                <label>When did it start?</label>
                <div className="pp-chip-row">
                  {["Suddenly", "Gradually"].map((o) => (
                    <button
                      key={o}
                      className={`pp-chip ${followup.onset === o ? "selected" : ""}`}
                      onClick={() => setFollowup((f) => ({ ...f, onset: o }))}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pp-field-block">
                <label>How long has it been going on?</label>
                <div className="pp-chip-row">
                  {["Today", "2-3 days", "5+ days", "2+ weeks"].map((o) => (
                    <button
                      key={o}
                      className={`pp-chip ${followup.duration === o ? "selected" : ""}`}
                      onClick={() => setFollowup((f) => ({ ...f, duration: o }))}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pp-field-block">
                <label>How bad does it feel right now? ({followup.severity}/10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={followup.severity}
                  onChange={(e) => setFollowup((f) => ({ ...f, severity: Number(e.target.value) }))}
                  className="pp-slider"
                />
              </div>
            </div>

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" onClick={() => go(1)}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "ayush" && (
          <div className="pp-center-card pp-wide">
            <h1>Would you like to share your Ayurvedic constitution?</h1>
            <p>Optional — this helps if you're consulting an AYUSH physician today.</p>

            <div className="pp-chip-row" style={{ justifyContent: "center", marginBottom: 22 }}>
              <button
                className={`pp-chip ${wantsAyush === true ? "selected" : ""}`}
                onClick={() => setWantsAyush(true)}
              >
                Yes, ask me
              </button>
              <button
                className={`pp-chip ${wantsAyush === false ? "selected" : ""}`}
                onClick={() => setWantsAyush(false)}
              >
                Skip this
              </button>
            </div>

            {wantsAyush && (
              <div className="pp-prakriti-grid">
                {PRAKRITI_OPTIONS.map((p) => (
                  <button
                    key={p.key}
                    className={`pp-prakriti-card ${prakriti === p.key ? "selected" : ""}`}
                    onClick={() => setPrakriti(p.key)}
                  >
                    <div className="pp-prakriti-name">{p.key}</div>
                    <div className="pp-prakriti-desc">{p.desc}</div>
                  </button>
                ))}
              </div>
            )}

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" disabled={wantsAyush === null} onClick={() => go(1)}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "documents" && (
          <div className="pp-center-card pp-wide">
            <h1>Have any prior prescriptions or reports?</h1>
            <p>Scan or upload them — we'll pull out the key details for your doctor.</p>

            {scanState === "idle" && (
              <button className="pp-scan-zone" onClick={simulateScan}>
                <ScanLine size={30} />
                <span>Tap to scan a document</span>
              </button>
            )}

            {scanState === "scanning" && (
              <div className="pp-scan-zone scanning">
                <Loader2 size={30} className="pp-spin" />
                <span>Reading document...</span>
              </div>
            )}

            {scanState === "done" && ocrFields && (
              <div className="pp-ocr-result">
                <div className="pp-ocr-header">
                  <FileCheck2 size={16} />
                  Extracted details — please check anything marked low-confidence
                </div>
                {ocrFields.map((f, i) => (
                  <div className="pp-ocr-field" key={f.label}>
                    <label>{f.label}</label>
                    <div className="pp-ocr-input-row">
                      <input value={f.value} onChange={(e) => updateOcrField(i, e.target.value)} />
                      <span
                        className={`pp-confidence-badge ${
                          f.confidence >= 85 ? "high" : f.confidence >= 65 ? "mid" : "low"
                        }`}
                      >
                        {f.confidence}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button className="pp-link-btn-lg" onClick={() => go(1)}>
              {scanState === "done" ? "Looks good, continue" : "I don't have any documents, skip"}
            </button>

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" onClick={() => go(1)}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "review" && (
          <div className="pp-center-card pp-wide">
            <h1>Review your summary</h1>
            <p>This is what your doctor will see first. Nothing is final until they confirm it.</p>

            <div className="pp-summary-card">
              <div className="pp-summary-row">
                <span className="pp-summary-label">Chief complaint</span>
                <span>{complaintChips.join(", ") || "—"}</span>
              </div>
              <div className="pp-summary-row">
                <span className="pp-summary-label">Details</span>
                <span>{complaintDetail || "—"}</span>
              </div>
              <div className="pp-summary-row">
                <span className="pp-summary-label">Onset / Duration</span>
                <span>
                  {followup.onset || "—"} · {followup.duration || "—"} · severity {followup.severity}/10
                </span>
              </div>
              {wantsAyush && (
                <div className="pp-summary-row">
                  <span className="pp-summary-label">Prakriti (AYUSH)</span>
                  <span>{prakriti || "Not selected"}</span>
                </div>
              )}
              {ocrFields && (
                <div className="pp-summary-row">
                  <span className="pp-summary-label">Prior documents</span>
                  <span>{ocrFields.map((f) => `${f.label}: ${f.value}`).join(" · ")}</span>
                </div>
              )}
            </div>

            <div className="pp-step-actions">
              <button className="pp-ghost-btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="pp-primary-btn" onClick={handleSubmit}>
                <Sparkles size={16} /> Submit to doctor
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="pp-center-card">
            <div className="pp-hero-mark success">
              <Check size={30} strokeWidth={3.5} />
            </div>
            <h1>You're all set</h1>
            <p>Your information has been sent to the doctor's queue.</p>
            <div className="pp-token-card">
              <div className="pp-token-label">Your UHID</div>
              <div className="pp-token-value">{submittedUhid}</div>
            </div>
            <p>Please have a seat — you'll be called when the doctor is ready.</p>
            <button className="pp-primary-btn pp-big" onClick={restart}>
              Done
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
