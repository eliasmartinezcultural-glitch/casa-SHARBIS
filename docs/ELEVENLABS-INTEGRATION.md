# Integración de voz ElevenLabs

## Estado
La ruta de servidor `api/voice.js` y la conexión de interfaz están implementadas. **La voz todavía no está activa en producción**: falta desplegar el backend, configurar secretos y seleccionar una voz de la cuenta.

## Arquitectura
Navegador SHARBIS → backend HTTPS autenticado → ElevenLabs Text-to-Speech → audio MP3.

El navegador nunca recibe la API key de ElevenLabs. La documentación oficial exige mantener la clave fuera del código cliente y permite limitar los permisos y cuotas de cada clave.

## Configuración en ElevenLabs
1. Entrar en la cuenta de ElevenLabs y elegir una voz en Voice Library o una voz propia autorizada.
2. También podés abrir Configuración en SHARBIS, conectar el backend y presionar **Consultar voces** para ver las voces en español no predeterminadas de tu cuenta. Elegí una y copiá su Voice ID.
3. Crear una API key limitada al endpoint de Text-to-Speech y asignarle una cuota controlada.
4. No pegar la clave en el chat ni en GitHub.
5. Guardarla como secreto `ELEVENLABS_API_KEY` en el backend.
6. Guardar el identificador de voz como `ELEVENLABS_VOICE_ID`.
7. El modelo por defecto del servidor es `eleven_flash_v2_5`, priorizando baja latencia; puede cambiarse con `ELEVENLABS_MODEL_ID`.

## Variables de backend
- `ELEVENLABS_API_KEY`
- `ELEVENLABS_VOICE_ID`
- `ELEVENLABS_MODEL_ID` (opcional)
- `SHARBIS_ACCESS_TOKEN`
- `SHARBIS_ALLOWED_ORIGIN`

## Prueba desde SHARBIS
Cuando el backend esté desplegado:
1. Abrir Configuración.
2. Ingresar la URL HTTPS del backend.
3. Ingresar el código privado que coincide con `SHARBIS_ACCESS_TOKEN`.
4. Presionar Conectar y verificar.
5. Si ElevenLabs figura listo, las respuestas habladas intentarán usar ElevenLabs y volverán a la voz del navegador si el servicio falla.

## Costos y control
La generación de audio consume créditos de ElevenLabs. Mantener una cuota limitada en la API key, respetar los límites de texto de la función y revisar el uso desde la cuenta. El endpoint limita la longitud del texto y aplica un límite de frecuencia básico por IP.

## Referencias oficiales
- https://elevenlabs.io/docs/api-reference/authentication
- https://elevenlabs.io/docs/api-reference/text-to-speech/convert
- https://elevenlabs.io/docs/eleven-api/guides/how-to/best-practices/security


## Voces predeterminadas

La integración consulta voces en español de tipo no predeterminado para evitar depender de voces predeterminadas que ElevenLabs está retirando a fines de 2026. Consultá las condiciones vigentes de tu cuenta y elegí una voz que tengas permiso de usar.
