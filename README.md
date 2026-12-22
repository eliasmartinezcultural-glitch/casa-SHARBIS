# SHARBIS — asistente personal online

SHARBIS se desarrolla en etapas. La interfaz pública funciona desde un navegador; el backend seguro está preparado como funciones Node.js y requiere despliegue separado.

## Interfaz online
- Interfaz adaptable a PC y móvil.
- Reconocimiento de voz del navegador y activación por nombre mientras la página permanece activa.
- Voz nativa del navegador como alternativa.
- Catálogo visible de módulos, permisos y fuentes.
- Acciones web básicas y consulta a Wikipedia.
- Configuración de backend privado desde la interfaz.

## Backend implementado (pendiente de despliegue)
- `api/voice.js`: ElevenLabs Text-to-Speech.
- `api/voices.js`: listado autenticado de voces en español de la cuenta ElevenLabs.
- `api/chat.js`: OpenAI Responses API con herramienta de búsqueda web.
- `api/health.js`: comprobación de servicios sin exponer secretos.
- `api/weather.js`: consulta meteorológica por localidad mediante Open-Meteo.
- `lib/server-security.js`: autenticación, CORS de origen único y límites básicos de frecuencia.
- `vercel.json`: configuración de funciones.

GitHub Pages no ejecuta funciones de servidor. Para activar estas rutas hay que desplegar el repositorio en un proveedor compatible, como Vercel, y configurar los secretos en el panel del proveedor. La conexión Vercel no está disponible desde esta sesión; por lo tanto, el backend no está activo todavía.

## Seguridad
- Las claves de ElevenLabs y OpenAI solo se leen desde variables de entorno del servidor.
- La interfaz usa un código de acceso propio, guardado solo en sessionStorage.
- CORS permite únicamente el origen de GitHub Pages configurado.
- No se guardan conversaciones en el servidor; las llamadas de OpenAI usan `store: false`.
- La memoria persistente y el control del sistema operativo siguen desactivados.
- Los límites de frecuencia en memoria son una protección básica y deben evolucionar a un limitador persistente antes de exponer el servicio a más usuarios.

## Documentación
- `docs/BACKEND-SETUP.md`: despliegue y variables secretas.
- `docs/ELEVENLABS-INTEGRATION.md`: voz ElevenLabs.
- `docs/SECURITY-AND-PERMISSIONS.md`: permisos y seguridad.
- `config/modules.json`: módulos y estado.
- `config/dialogues.json`: reglas de diálogo.
- `config/integrations.json`: catálogo de integraciones, permisos y costos.
- `config/permissions.json`: matriz de permisos y niveles de riesgo R0–R4.
- `config/capabilities.json`: inventario de capacidades con estados reales.
- `docs/OPERATING-MODEL.md`: reglas operativas, privacidad y etapas de desarrollo.
- `config/sources.json`: catálogo de fuentes.

## Gobierno y permisos
SHARBIS opera por defecto en modo de solo lectura. Las acciones se clasifican por riesgo: consultas, acciones públicas, acceso a datos privados, acciones con consecuencias y acciones destructivas. El envío/publicación/compra exige vista previa y aprobación; las acciones destructivas quedan denegadas por defecto. Consultar `config/permissions.json` y `docs/OPERATING-MODEL.md`.

## Límites actuales
La escucha de voz depende del navegador y no es una escucha permanente del sistema operativo. El control de archivos, aplicaciones y comandos locales requiere un agente de escritorio futuro.

## Desarrollo y pruebas

El backend no necesita dependencias externas de Node para sus rutas. Requiere Node.js 20 o superior. Ejecutar `npm test` para pruebas de seguridad y `npm run check` para validar sintaxis.
