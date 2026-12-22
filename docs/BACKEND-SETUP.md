# SHARBIS — backend seguro

Este repositorio conserva GitHub Pages como interfaz pública. Las rutas `api/` se ejecutan únicamente cuando el repositorio también se despliega en una plataforma compatible con funciones Node.js (por ejemplo, Vercel). GitHub Pages no ejecuta estas funciones.

## Arquitectura

- `api/health.js`: estado de los servicios, sin exponer credenciales.
- `api/voice.js`: texto a voz con ElevenLabs.
- `api/voices.js`: lista autenticada de voces en español de la cuenta, sin exponer la API key.
- `api/chat.js`: conversación e investigación web mediante OpenAI Responses API.
- `lib/server-security.js`: CORS de origen único, autenticación por token, límites básicos de frecuencia.
- `vercel.json`: configuración de funciones.

## Variables secretas del backend

Configurar directamente en el panel de secretos del proveedor; nunca en GitHub:

| Variable | Uso |
|---|---|
| `SHARBIS_ACCESS_TOKEN` | Clave privada de acceso a la pasarela de SHARBIS. Generar una cadena aleatoria larga y única. |
| `SHARBIS_ALLOWED_ORIGIN` | `https://eliasmartinezcultural-glitch.github.io` |
| `ELEVENLABS_API_KEY` | Clave API privada de ElevenLabs. |
| `ELEVENLABS_VOICE_ID` | Identificador de la voz elegida en ElevenLabs. |
| `ELEVENLABS_MODEL_ID` | Opcional; por defecto `eleven_flash_v2_5`. |
| `OPENAI_API_KEY` | Clave API privada de OpenAI Platform; independiente de una suscripción ChatGPT. |
| `OPENAI_MODEL` | Opcional; por defecto `gpt-6.1-terra`. |

No copiar claves en el chat ni en archivos del repositorio. Los secretos se leen en tiempo de ejecución y nunca se devuelven en respuestas.

## Configuración de la interfaz

En SHARBIS → Configuración:
1. Pegar la URL HTTPS del backend desplegado.
2. Ingresar el mismo `SHARBIS_ACCESS_TOKEN` que se guardó como secreto.
3. Presionar Conectar y verificar estado.
4. El código de acceso se guarda solo en `sessionStorage` y se pierde al cerrar la pestaña.

## Seguridad aplicada

- CORS acepta únicamente el origen configurado.
- Todas las rutas requieren autenticación, incluso el chequeo de salud.
- Comparación de token en tiempo constante.
- Límites de tamaño de texto y de frecuencia por IP (en memoria por instancia; protección básica, no sustituto de un rate limiter persistente).
- No se guarda el historial en el servidor; la API de OpenAI recibe `store: false`.
- No hay ejecución de comandos ni acceso a archivos locales.
- Las llamadas a proveedores ocurren exclusivamente desde el servidor.

## Estado y limitaciones

El backend queda preparado en el repositorio, pero no se activa en GitHub Pages. Hace falta desplegarlo en un proveedor de funciones, agregar secretos en su panel y probarlo con credenciales reales. La integración de Vercel no está conectada a una cuenta/equipo accesible desde esta sesión, por lo que no se debe afirmar que está desplegado.
