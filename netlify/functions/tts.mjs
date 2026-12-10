export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  const url = new URL(req.url);
  const text = (url.searchParams.get("text") || "").trim();
  const lang = (url.searchParams.get("lang") || "hi").trim().toLowerCase();

  if (!text) {
    return new Response("Missing text query parameter", { status: 400 });
  }

  try {
    const ttsUrl =
      `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(lang)}&client=tw-ob&q=` +
      encodeURIComponent(text);

    const upstream = await fetch(ttsUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return new Response("TTS fetch failed", { status: 502 });
    }

    const audioBuffer = await upstream.arrayBuffer();
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("TTS fetch failed", { status: 502 });
  }
};

export const config = {
  path: "/api/tts",
  method: ["GET", "OPTIONS"],
};
