const { setCors, authorized, allowRequest, reject } = require("../lib/server-security");

const INSTRUCTIONS = [
  "Sos SHARBIS, un asistente personal en español rioplatense.",
  "Respondé con claridad, criterio, precisión y sin fingir capacidades.",
  "Separá hechos, inferencias y opiniones. Si usás búsqueda web, citá las fuentes devueltas por la herramienta.",
  "No inventes fechas, contactos, estadísticas, precios, fuentes ni resultados.",
  "No ejecutes acciones externas ni solicites datos secretos. Esta API solo conversa e investiga.",
  "Priorizá fuentes primarias y recientes. Si no hay evidencia suficiente, decilo.",
  "Mantené las respuestas breves salvo que el usuario pida profundidad."
].join("\n");

function extractResponse(data) {
  const chunks = [];
  const citations = [];
  for (const item of data.output || []) {
    if (item.type !== "message") continue;
    for (const part of item.content || []) {
      if (part.type === "output_text" && part.text) {
        chunks.push(part.text);
        for (const annotation of part.annotations || []) {
          if (annotation.type === "url_citation" && annotation.url) {
            citations.push({ title: annotation.title || annotation.url, url: annotation.url });
          }
        }
      }
    }
  }
  return { text: chunks.join("\n").trim(), citations: citations.filter((item, index, all) => all.findIndex(x => x.url === item.url) === index).slice(0, 8) };
}

module.exports = async function handler(req, res) {
  if (!setCors(req, res)) return reject(res, 403, "Origen no autorizado.");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return reject(res, 405, "Método no permitido.");
  if (!allowRequest(req, res, "chat", 10)) return reject(res, 429, "Límite temporal de consultas alcanzado. Esperá un minuto.");
  if (!authorized(req)) return reject(res, 401, "Acceso privado no autorizado.");

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return reject(res, 503, "El cerebro conversacional todavía no está configurado en el servidor.");
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length || messages.length > 12) return reject(res, 400, "Enviá entre 1 y 12 mensajes recientes.");
  const safeMessages = [];
  let totalCharacters = 0;
  for (const message of messages.slice(-8)) {
    if (!["user", "assistant"].includes(message?.role) || typeof message?.content !== "string") continue;
    const remaining = 9000 - totalCharacters;
    if (remaining <= 0) break;
    const content = message.content.trim().slice(0, Math.min(1800, remaining));
    if (content) { safeMessages.push({ role: message.role, content }); totalCharacters += content.length; }
  }
  if (!safeMessages.length) return reject(res, 400, "No hay mensajes válidos para procesar.");

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.1-terra",
        instructions: INSTRUCTIONS,
        input: safeMessages,
        tools: [{ type: "web_search" }],
        reasoning: { effort: "low" },
        max_output_tokens: 900,
        store: false
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return reject(res, response.status === 429 ? 429 : 502, "El proveedor de IA rechazó la consulta. " + String(data.error?.message || "Error del servicio.").slice(0, 300));
    const result = extractResponse(data);
    if (!result.text) return reject(res, 502, "El proveedor no devolvió texto utilizable.");
    return res.status(200).json(result);
  } catch {
    return reject(res, 502, "No se pudo conectar con el servicio de inteligencia artificial.");
  }
};
