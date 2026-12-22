# SHARBIS — asistente online y de escritorio

SHARBIS se desarrolla por etapas. La fase online funciona desde un navegador moderno y no requiere instalar Python, Ollama ni programas adicionales.

## Fase online (GitHub Pages)

- Interfaz web adaptable a PC y móvil.
- Reconocimiento de voz del navegador (Chrome/Edge compatibles), con activación por nombre «Sharbis» mientras la escucha está activa.
- Respuesta hablada mediante las voces que el navegador/sistema tenga disponibles.
- Selector de voz en español cuando existe, control de velocidad y opción para silenciar.
- Órdenes para abrir YouTube, Google y ChatGPT.
- Búsquedas en Google y YouTube.
- Consultas breves a Wikipedia.
- Hora y fecha local.
- Estado de micrófono, conversación visual y accesos rápidos.

### Limitaciones honestas de la fase online

- El reconocimiento de voz web depende del navegador y puede enviar audio al servicio de reconocimiento del proveedor del navegador. No se debe asumir que es procesamiento privado o totalmente local.
- La pestaña debe permanecer abierta y activa; el navegador puede suspender la escucha. No equivale a un servicio de escucha permanente de Windows.
- Las voces disponibles dependen del navegador y del sistema operativo.
- No hay todavía un modelo de IA conectado a esta página. Las consultas generales se derivan a una búsqueda web; abrir ChatGPT no conecta automáticamente esta aplicación con una cuenta de ChatGPT.
- No puede abrir programas locales, controlar archivos ni ejecutar acciones del sistema desde una página web.

## Publicación

GitHub Pages debe publicar desde la raíz de la rama `main`. El punto de entrada es `index.html`.

## Fase de escritorio (posterior)

Se conservan los archivos Python como base de trabajo para una futura versión local con Vosk, Ollama y control autorizado del equipo. No necesitás instalarlos para probar la fase online.

## Seguridad

SHARBIS no ejecuta código arbitrario, no solicita claves de API y no almacena credenciales. Las órdenes de esta fase se limitan a acciones web explícitas.
