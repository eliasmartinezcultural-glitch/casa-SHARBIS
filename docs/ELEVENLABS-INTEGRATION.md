# Integración de voz ElevenLabs

## Estado

ElevenLabs queda definido como proveedor preferido de voz de salida, pero **todavía no está conectado**. La interfaz seguirá usando la voz nativa del navegador como alternativa hasta desplegar un backend seguro y configurar credenciales.

## Arquitectura obligatoria

Navegador SHARBIS → endpoint propio HTTPS → ElevenLabs Text-to-Speech → audio de respuesta.

La clave ELEVENLABS_API_KEY debe existir únicamente como secreto del backend. Nunca debe aparecer en assets/js, HTML, archivos JSON públicos, manifest.webmanifest, repositorio ni logs.

## Configuración en ElevenLabs

1. Crear una API key desde la cuenta oficial.
2. Restringir sus permisos a los endpoints de voz necesarios y establecer un límite de créditos/cuota.
3. No pegar la clave en el chat ni en GitHub como texto de archivo.
4. Guardarla únicamente en el gestor de secretos del backend cuando ese servicio esté elegido y creado.
5. Elegir una voz autorizada y guardar su Voice ID como configuración no secreta del backend.

## Lo que falta para activarlo

- Elegir y desplegar backend HTTPS con función de voz.
- Crear el secreto ELEVENLABS_API_KEY directamente en el panel seguro del proveedor.
- Definir ELEVENLABS_VOICE_ID y modelo/formato compatibles.
- Implementar límites de longitud, frecuencia, errores y control de costos.
- Probar reproducción y fallback en Chrome/Edge.

No se debe llamar a ElevenLabs directamente desde el navegador con la API key. La documentación oficial prohíbe exponerla en código cliente.
