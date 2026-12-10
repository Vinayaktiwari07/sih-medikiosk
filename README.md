# MediKiosk — AI Clinical Intake & Case-Taking Platform (SIH 2026 · SIH26047)

**Developed by Team ByteForce** for **Smart India Hackathon 2026 (Problem Statement `SIH26047` — Patient Case-Taking Software)** targeting **ABDM / NHA**, the **Ministry of Ayush**, and **All India Institute of Ayurveda (AIIA)** OPDs.

## Live Demo & Links

- **Live Deployed App (Netlify):** [https://sih-medikiosk-byteforce.netlify.app/](https://sih-medikiosk-byteforce.netlify.app/)
- **GitHub Repository:** [https://github.com/krishan9059/sih-medikiosk](https://github.com/krishan9059/sih-medikiosk)
- **Evaluator Presentation:** [`MediKiosk_Evaluator_Presentation.pptx`](./MediKiosk_Evaluator_Presentation.pptx)

---

## Architecture Diagrams

### End-to-End System Architecture
![MediKiosk System Architecture](./system_architecture_diagram.png)

### Hybrid Medical Document OCR Architecture
![Hybrid Medical Document OCR Architecture](./ocr_architecture_diagram.png)

---

## Overview

MediKiosk is a walk-up, voice-and-touch patient intake kiosk paired with a human-in-the-loop **Doctor Case-Taking Review Portal**:

1. **8-Language Voice & UI (`hi`, `en`, `bn`, `ta`, `mr`, `te`, `gu`, `kn`)** — Dynamic full-UI translation, Web Speech API (`SpeechRecognition` / `speechSynthesis`), and server-proxied Indic TTS (`/api/tts`) with non-overlapping audio playback control.
2. **DPDP Act 2023 Audio Consent** — Spoken privacy notice in the patient's selected language, 3 granular purpose toggles, and one-tap revocation.
3. **Zero-Smartphone Identification** — Simulated instant 12-digit Aadhaar OTP → 14-digit ABHA generation, existing ABHA lookup, or walk-up manual enrollment.
4. **Dual Clinical Mode Routing** — **AYUSH** (*10-Fold Dashavidha Pariksha*: Prakriti, Vikriti, Sara, Samhanana, Ahara Shakti/Agni, Koshtha, Ahara-Vihara) & **Allopathy** (*SOCRATES*).
5. **Adaptive AI Interview & Deterministic Red-Flag Safety** — 2–3 turn Gemini 3.7 Flash cascade (`/api/interview`) generating contextual quick-tap options, guarded *before* LLM calls by deterministic multilingual safety rule `#EF-04` (`redFlagKeywords`) for immediate Emergency Casualty routing.
6. **Hybrid Medical Document OCR (`/api/ocr`)** — Emulates `PaddleOCR v4 / PP-Structurev2` (printed lab reports) + `TrOCR / GOT-OCR 2.0` (cursive doctor prescriptions) via Gemini multimodal vision with offline clinical fallbacks, flagging `<80%` ambiguous readings amber for human tap verification and abnormal biomarkers (e.g. `HbA1c 8.4%`) red.
7. **Doctor EMR Portal, Dual Coding & FHIR R4** — Editable clinical draft, simultaneous **NAMASTE (`AYU-DIS-0142`) ↔ WHO ICD-11 TM2 (`TM2-GA-04.1`)** coding, chronological document timeline, and live **ABDM NRCeS FHIR R4** `ClinicalArtifactBundle` JSON viewer.

---

## Tech Stack

- **Frontend SPA:** `kiosk.html` (HTML5, Vanilla ES6+ JS, 9 views + 2 modals), `tailwind.css` (Tailwind CSS v3.4.19 locally compiled for zero-CDN reliability), `bg.png`, Web Speech API, HTML5 `FileReader`.
- **Serverless Production Backend (Netlify):** `netlify.toml` + `netlify/functions/` (`interview.mjs`, `ocr.mjs`, `tts.mjs`) reading `GEMINI_API_KEY` from Netlify environment secrets.
- **Local Python Backend:** `server.py` (Python 3 `http.server.SimpleHTTPRequestHandler` + `socketserver.TCPServer` on port `3000` with in-memory `audio_cache`).
- **AI Model Cascade:** `gemini-3.7-flash` → `gemini-3.1-flash-lite` → `gemini-3.1-flash-lite-preview` → `gemini-3-flash-preview` + offline deterministic rule fallbacks.

---

## Running Locally

```bash
# Set your Gemini API key in .env (gitignored) or environment
export GEMINI_API_KEY="your-key-here"   # PowerShell: $env:GEMINI_API_KEY="..."
python server.py
# Open http://localhost:3000
```

---

## Research Basis & Limitations

### Clinical & Technical Evidence
1. **Hindelang, Sitaru & Zink (2024), *Chatbots for Medical History-Taking*, JMIR Med Inform, DOI `10.2196/56628`**
   - **What it shows:** Reviews 15 observational studies and 3 RCTs on chatbot history-taking. Automated collection can improve efficiency and access, with 24/7 data collection ([PMC11393511](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11393511/), [JMIR PDF](https://medinform.jmir.org/2024/1/e56628/PDF)).
   - **Limitations:** Studies vary in design and method, limiting generalizability; chatbots can also hurt trust in sensitive conversations, and patient data raises security concerns ([JMIR Preprint](https://preprints.jmir.org/preprint/56628/accepted), [PMC11393511](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11393511/)).
   - **What MediKiosk does:** Keeps the interview short (2–3 turns), spoken in 8 regional languages, and preserves the doctor's consultation role via an editable safe draft, backed by audio-explained DPDP consent with instant revocation.

2. **Kumar et al. (2025), *ASR Under the Stethoscope*, arXiv `2512.10967`**
   - **What it shows:** The first audit of speech recognition on real clinical interviews in Kannada, Hindi, and Indian English ([arXiv:2512.10967](https://www.arxiv.org/pdf/2512.10967)).
   - **Limitations:** Some ASR systems perform well on Indian English but fail on code-mixed or vernacular speech; medical jargon and hospital audio quality also degrade accuracy ([arXiv:2512.10967](https://www.arxiv.org/pdf/2512.10967)).
   - **What MediKiosk does:** Voice, typed text, and contextual quick-tap option buttons give patients immediate fallbacks whenever speech recognition fails.

### Open Gaps & Honest Prototype Limitations
1. **Browser Web Speech API vs. Dialects & Hinglish (Most Vulnerable Point):** The current prototype relies on the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which is weak on regional dialects, code-mixed Hinglish, and noisy OPD environments. Production deployment requires swapping in dedicated Indic ASR pipelines (e.g., Bhashini Conformer / IndicASR).
2. **Cloud LLM Dependency vs. DPDP Act 2023 Data Residency:** Current AI intake and vision calls route through cloud Gemini APIs with simulated local DPDP consent; production hospital rollout requires Indian-region / on-prem inference and auditable ABDM consent artifacts.
3. **No Measured Benchmark Evaluation Yet:** We have not yet run a controlled evaluation measuring clinical Word Error Rate (WER), prescription OCR accuracy (CER/F1), or triage sensitivity/specificity on live patient cohorts.
4. **Red-Flag Keyword Guard vs. Transliteration / Misspellings:** Deterministic safety rule `#EF-04` (`redFlagKeywords`) checks explicit scripts and phrases, meaning transliterated Hinglish (e.g., `"seene me dard"`) or misspellings could miss the keyword fast-path and rely on secondary LLM detection.
5. **Simulated External Health Rails:** UIDAI Aadhaar OTP (`782910`), instant ABHA creation, and NHA ABDM Sandbox push are simulated for hackathon demonstration.
