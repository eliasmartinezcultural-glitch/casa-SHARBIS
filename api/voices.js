const { setCors, authorized, allowRequest, reject } = require("../lib/server-security");

module.exports = async function handler(req, res) {
  if (!setCors(req, res)) return reject(res, 403, "Origen no autorizado.");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return reject(res, 405, "Método no permitido.");
  if (!allowRequest(req, res, "voices", 10)) return reject(res, 429, "Demasiadas consultas a la biblioteca de voces.");
  if (!authorized(req)) return reject(res, 401, "Acceso privado no autorizado.");
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return reject(res, 503, "La clave de ElevenLabs todavía no está configurada.");
  try {
    const url = new URL("https://api.elevenlabs.io/v2/voices");
    url.search = new URLSearchParams({ language: "es", page_size: "100", voice_type: "non-default", include_total_count: "false" }).toString();
    const response = await fetch(url, { headers: { "xi-api-key": apiKey, "Accept": "application/json" } });
    if (!response.ok) return reject(res, response.status === 429 ? 429 : 502, "No se pudo consultar la biblioteca de voces de ElevenLabs.");
    const data = await response.json();
    const voices = (data.voices || []).map(voice => ({
      voice_id: voice.voice_id,
      name: voice.name,
      category: voice.category || "sin categoría",
      is_owner: Boolean(voice.is_owner),
      accent: voice.labels?.accent || "",
      gender: voice.labels?.gender || "",
      age: voice.labels?.age || "",
      language: voice.labels?.language || "es"
    })).filter(voice => voice.voice_id && voice.name);
    return res.status(200).json({ voices, count: voices.length, source: "ElevenLabs" });
  } catch {
    return reject(res, 502, "No se pudo conectar con la biblioteca de voces.");
  }
};
