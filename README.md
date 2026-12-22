# SHARBIS — asistente online y de escritorio

SHARBIS se desarrolla por etapas. La fase online funciona desde un navegador moderno y no requiere instalar Python, Ollama ni programas adicionales.

## Estado real de la fase online

- Interfaz web adaptable a PC y móvil.
- Reconocimiento de voz del navegador (Chrome/Edge compatibles), con activación por nombre mientras la página está activa.
- Voz de salida nativa del navegador como alternativa temporal.
- Registro visible de módulos, fuentes y permisos.
- Diálogos e intenciones documentados en config/dialogues.json.
- Catálogo de fuentes documentado en config/sources.json.
- Política de permisos en config/modules.json y docs/SECURITY-AND-PERMISSIONS.md.
- Órdenes web básicas, búsquedas, Wikipedia, hora y fecha.

## ElevenLabs

ElevenLabs es el proveedor preferido definido para voz de salida, pero todavía NO está conectado. Hace falta un backend HTTPS con secreto privado. La clave API nunca se coloca en GitHub Pages, JavaScript, HTML ni archivos públicos. Ver docs/ELEVENLABS-INTEGRATION.md.

## Fuentes y calidad de información

SHARBIS diferencia fuentes primarias, secundarias y agregadores. El registro inicial es una lista de accesos, no una conexión automática ni una verificación en tiempo real. Para responder con rigor, cada búsqueda futura debe recuperar la página original, registrar fecha y enlazar evidencia.

## Permisos y seguridad

- Micrófono: permiso del navegador por acción del usuario.
- Sitios externos: se abren por órdenes explícitas.
- Memoria persistente: desactivada.
- Archivos locales y comandos de Windows: no accesibles desde GitHub Pages.
- Claves API: prohibidas en el cliente y en el repositorio.
- Acciones sensibles futuras: requerirán confirmación individual.

## Limitaciones

- El reconocimiento de voz web puede enviar audio al proveedor del navegador; no debe considerarse procesamiento local ni escucha privada permanente.
- La pestaña debe permanecer abierta y el navegador puede suspender la escucha.
- No hay todavía un modelo de IA conversacional conectado.
- Abrir ChatGPT no integra automáticamente esta web con una cuenta.
- Los enlaces del registro de fuentes no implican que SHARBIS los consulte automáticamente.

## Publicación

GitHub Pages debe publicar desde la raíz de main. Punto de entrada: index.html.

## Próximas etapas

1. Backend seguro y voz ElevenLabs.
2. Motor conversacional con proveedor elegido y límites de costo.
3. Investigación web con citas y verificación de actualidad.
4. Memoria opcional, transparente y controlable.
5. Agente de escritorio con permisos granulares y confirmaciones.
