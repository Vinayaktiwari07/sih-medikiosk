const GEMINI_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
  "gemini-3.1-flash-lite-preview",
  "gemini-3-flash-preview",
];

const SYSTEM_PROMPT = `You are the AI Clinical Intake & Triage Engine for MediKiosk (Ayushman Bharat Digital Health Mission / ABDM).
Your goal is to conduct a fast, empathetic, and highly focused medical anamnesis interview with an OPD hospital patient.

Instructions:
1. Speak in the requested patient language (e.g. Hindi, English, Bengali, Tamil, Marathi, Telugu, Gujarati, Kannada). Use natural conversational script (Devanagari for Hindi, etc.).
2. Ask only ONE focused follow-up question per turn.
3. Keep the interview very brief: maximum 2 to 3 questions total before completing.
4. For each question, generate 3 to 4 tailored, realistic quick-tap option buttons in the patient's language based on what they said.
   - Example (Fever): '1-2 दिन से हल्का बुखार', '3-5 दिन से ठंड/कंपकंपी के साथ', '1 हफ्ते से तेज बुखार व खांसी', 'उल्टी और बदन दर्द के साथ'.
   - Example (Joint Pain): 'सुबह उठने पर ज्यादा जकड़न होती है', 'चलने-फिरने पर घुटनों में दर्द बढ़ता है', 'सूजन और लाली भी है'.
5. Emergency Red-Flag Detection:
   - If patient symptoms suggest an acute emergency (e.g. severe crushing chest pain, radiating left arm pain, acute severe breathlessness/dyspnea, hemoptysis, sudden paralysis, severe head trauma, altered consciousness), immediately set is_completed=true, triage_result.status='RED_FLAG', and severity='Critical'.
6. When question_count >= 2, or when sufficient clinical history is obtained, set is_completed=true:
   - Provide a warm concluding message in question and speech_text explaining that the clinical case draft is ready for the doctor.
   - Fill triage_result completely with status ('NORMAL' or 'RED_FLAG'), severity ('Mild', 'Moderate', 'Severe', 'Critical'), clinical reason, chief_complaint, suspected_condition, namaste_code, icd11_code, socrates, and dashavidha.

Return STRICTLY valid JSON:
{
  "question": "Question text in patient language (or completion message if is_completed is true)",
  "speech_text": "Short conversational spoken text for TTS in patient language",
  "options": [
    {"text": "Option 1 in patient language", "code": "Code1", "prakriti": "Prakriti1"}
  ],
  "is_completed": false,
  "triage_result": {
    "status": "NORMAL" or "RED_FLAG",
    "severity": "Mild" or "Moderate" or "Severe" or "Critical",
    "reason": "Clear explanation of triage decision",
    "chief_complaint": "Extracted chief complaint",
    "suspected_condition": "Probable medical diagnosis / term",
    "namaste_code": "e.g. AYU-DIS-0142",
    "icd11_code": "e.g. TM2-GA-04.1 or MD90.0",
    "socrates": {
      "site": "...",
      "onset": "...",
      "character": "...",
      "severity": "..."
    },
    "dashavidha": {
      "prakriti": "...",
      "vikriti": "...",
      "aharaShakti": "..."
    }
  }
}`;

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return Response.json(
      { error: "GEMINI_API_KEY is not configured in Netlify environment variables" },
      { status: 500 }
    );
  }

  try {
    const data = await req.json().catch(() => ({}));
    const lang = data.lang || "hi";
    const dept = data.department || "Kayachikitsa (Ayurveda)";
    const patientInfo = data.patient || {};
    const history = data.history || [];
    const patientText = data.text || "";
    const questionCount = data.questionCount || 0;

    const userContext = `Language: ${lang}
Clinical Department: ${dept}
Patient Profile: ${patientInfo.name || "Patient"} (${patientInfo.age || 52}/${patientInfo.gender || "M"})
Question Count So Far: ${questionCount}
Conversation History So Far: ${JSON.stringify(history)}
Patient's Latest Reply: ${patientText}
`;

    const geminiPayload = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userContext }] }],
      generationConfig: {
        response_mime_type: "application/json",
        temperature: 0.3,
      },
    };

    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      try {
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(geminiPayload),
          signal: AbortSignal.timeout(8000),
        });
        if (!resp.ok) {
          lastErr = `HTTP ${resp.status}`;
          continue;
        }
        const raw = await resp.json();
        const text = raw.candidates[0].content.parts[0].text;
        const parsed = JSON.parse(text);
        parsed._model_used = model;
        return Response.json(parsed);
      } catch (err) {
        lastErr = String(err);
      }
    }

    return Response.json(
      { error: `All Gemini models failed. Last error: ${lastErr}` },
      { status: 500 }
    );
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

export const config = {
  path: "/api/interview",
  method: ["POST", "OPTIONS"],
};
