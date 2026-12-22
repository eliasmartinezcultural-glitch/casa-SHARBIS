const { setCors, authorized, allowRequest, reject } = require("../lib/server-security");

module.exports = function handler(req, res) {
  if (!setCors(req, res)) return reject(res, 403, "Origen no autorizado.");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return reject(res, 405, "Método no permitido.");
  if (!allowRequest(req, res, "health", 30)) return reject(res, 429, "Demasiadas verificaciones; esperá un minuto.");
  if (!authorized(req)) return reject(res, 401, "Acceso privado no autorizado.");
  return res.status(200).json({
    service: "SHARBIS secure gateway",
    status: "online",
    voice: Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID),
    voiceLibrary: Boolean(process.env.ELEVENLABS_API_KEY),
    conversation: Boolean(process.env.OPENAI_API_KEY),
    privacy: { serverConversationStorage: false, browserPersistentMemory: false }
  });
};
