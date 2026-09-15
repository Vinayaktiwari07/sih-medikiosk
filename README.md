# SIH MediKiosk — Patient Case Taking System

React + Vite frontend for SIH26047, built around Login → Doctor / Receptionist / Patient.

## Run it

```
npm install
npm run dev
```

Open the URL it prints, then sign in from `/login`. The role dropdown (Doctor /
Receptionist / Patient) sends you to the matching page — nothing is a real
backend yet, so any email/password works.

## Structure

```
src/
  App.jsx              routes, wires each page to react-router's useNavigate
  ProtectedRoute.jsx    redirects to /login if the stored role doesn't match the route
  main.jsx
  pages/
    LoginPage.jsx / .css
    DoctorPage.jsx / .css
    ReceptionistPage.jsx / .css
    PatientPage.jsx / .css
```

Each page component is framework-agnostic — none of them import
`react-router-dom` directly. They take `onNavigate` / `onLogout` callback
props, which `App.jsx` supplies via `useNavigate()`. If you use a page
component standalone (e.g. in Storybook or an artifact preview) without those
props, it falls back to a toast message instead of crashing.

## What's real vs. mocked

Everything UI/UX is real and interactive. The following are deliberately
mocked with static data and `setTimeout`s, per the SIH26047 strategy report's
"what NOT to build in a hackathon timeframe" guidance:

- Voice input (mic button simulates "listening" then fills in sample text)
- Document OCR (scan button simulates extraction with confidence scores)
- ABHA/Aadhaar lookup and ABDM/FHIR push (buttons show a success toast)
- NAMASTE/ICD-11 diagnosis suggestions (static list, not a real terminology API)
- All patient/appointment/queue data (in-memory React state, resets on reload)

Swap these for real API calls when you're ready — search each file for `TODO`
comments marking where a real backend call should go.

## Login → role → route

| Role | Route | localStorage key |
|---|---|---|
| Doctor | `/doctor` | `sih_role = "Doctor"` |
| Receptionist | `/receptionist` | `sih_role = "Receptionist"` |
| Patient | `/patient` | `sih_role = "Patient"` |

`ProtectedRoute` reads `sih_role` from localStorage; clearing it (or the
"Log out" buttons in Doctor/Receptionist settings) sends you back to
`/login`.
