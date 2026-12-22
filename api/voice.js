const { setCors, authorized, allowRequest, reject } = require("../lib/server-security");

module.exports = async function handler(req, res) {
  if (!setCors(req, res)) return reject(res, 403, "Origen no autorizado.");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return reject(res, 405, "Método no permitido.");
  if (!authorized(req)) return reject(res, 401, "Acceso privado no autorizado.");
  if (!allowRequest(req, res, "voice", 12)) return reject(res, 429, "Límite temporal de voz alcanzado. Esperá un minuto.");

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) return reject(res, 503, "La voz ElevenLabs todavía no está configurada en el servidor.");

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const speed = Number(req.body?.speed ?? 1);
  if (!text || text.length > 1200) return reject(res, 400, "El texto debe contener entre 1 y 1200 caracteres.");
  if (!Number.isFinite(speed) || speed < 0.75 || speed > 1.2) return reject(res, 400, "Velocidad fuera del rango permitido.");

  try {
    const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId) + "?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({
        text,
        model_id: process.env.ELEVENLABS_MODEL_ID || "eleven_flash_v2_5",
        language_code: "es",
        voice_settings: { stability: 0.55, similarity_boost: 0.78, style: 0.15, use_speaker_boost: true, speed }
      })
    });
    if (!response.ok) {
      return reject(res, response.status === 429 ? 429 : 502, response.status === 429 ? "Se alcanzó el límite de uso de ElevenLabs." : "ElevenLabs no pudo generar el audio.");
    }
    const audio = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(audio.length));
    res.setHeader("Content-Disposition", "inline; filename=sharbis-response.mp3");
    return res.status(200).send(audio);
  } catch {
    return reject(res, 502, "No se pudo conectar con el servicio de voz.");
  }
};
