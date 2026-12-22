const { setCors, authorized, allowRequest, reject } = require("../lib/server-security");

const descriptions = {
  0:"despejado",1:"mayormente despejado",2:"parcialmente nublado",3:"cubierto",
  45:"niebla",48:"niebla con escarcha",
  51:"llovizna débil",53:"llovizna moderada",55:"llovizna intensa",56:"llovizna helada débil",57:"llovizna helada intensa",
  61:"lluvia débil",63:"lluvia moderada",65:"lluvia intensa",66:"lluvia helada débil",67:"lluvia helada intensa",
  71:"nieve débil",73:"nieve moderada",75:"nieve intensa",77:"granos de nieve",
  80:"chaparrones débiles",81:"chaparrones moderados",82:"chaparrones fuertes",85:"chaparrones de nieve débiles",86:"chaparrones de nieve fuertes",
  95:"tormenta",96:"tormenta con granizo débil",99:"tormenta con granizo intenso"
};

module.exports = async function handler(req, res) {
  if (!setCors(req, res)) return reject(res, 403, "Origen no autorizado.");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return reject(res, 405, "Método no permitido.");
  if (!allowRequest(req, res, "weather", 20)) return reject(res, 429, "Límite temporal de consultas meteorológicas alcanzado.");
  if (!authorized(req)) return reject(res, 401, "Acceso privado no autorizado.");

  const location = typeof req.body?.location === "string" ? req.body.location.trim().slice(0, 90) : "";
  if (!location) return reject(res, 400, "Indicá una localidad.");
  try {
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.search = new URLSearchParams({ name: location, count: "1", language: "es", format: "json", countryCode: "AR" }).toString();
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) return reject(res, 502, "No se pudo localizar esa localidad.");
    const geoData = await geoResponse.json();
    const place = geoData.results?.[0];
    if (!place) return reject(res, 404, "No encontré esa localidad en Argentina.");

    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.search = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "1"
    }).toString();
    const forecastResponse = await fetch(forecastUrl);
    if (!forecastResponse.ok) return reject(res, 502, "El servicio meteorológico no respondió.");
    const forecast = await forecastResponse.json();
    const current = forecast.current || {};
    const daily = forecast.daily || {};
    return res.status(200).json({
      location: [place.name, place.admin1, place.country].filter(Boolean).join(", "),
      time: current.time || null,
      temperature: current.temperature_2m ?? null,
      feelsLike: current.apparent_temperature ?? null,
      humidity: current.relative_humidity_2m ?? null,
      wind: current.wind_speed_10m ?? null,
      precipitation: current.precipitation ?? null,
      conditions: descriptions[current.weather_code] || "condición no clasificada",
      min: daily.temperature_2m_min?.[0] ?? null,
      max: daily.temperature_2m_max?.[0] ?? null,
      precipitationProbability: daily.precipitation_probability_max?.[0] ?? null,
      source: "Open-Meteo",
      sourceUrl: "https://open-meteo.com/en/docs"
    });
  } catch {
    return reject(res, 502, "No se pudo consultar el servicio meteorológico.");
  }
};
