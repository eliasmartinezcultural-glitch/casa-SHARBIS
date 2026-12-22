# SHARBIS — asistente de escritorio para Windows

SHARBIS es un asistente local de voz y conversación. Esta etapa está enfocada exclusivamente en una PC Windows.

## Qué hace esta primera versión

- Escucha continuamente desde el micrófono.
- Reconoce la palabra de activación **SHARBIS** usando reconocimiento de voz local.
- Responde hablando mediante la voz instalada en Windows.
- Abre YouTube y Google.
- Busca términos en YouTube o Google mediante órdenes habladas.
- Responde preguntas generales usando Ollama y el modelo local `llama3.2`.
- Mantiene un historial corto de la conversación mientras está abierto.

El audio para detectar la palabra de activación se procesa localmente con Vosk; no se transmite a un servicio de reconocimiento en Internet. La consulta al modelo también es local mediante Ollama.

## Instalación

1. Instalá Python 3.11 para Windows.
2. Instalá Ollama desde https://ollama.com/download.
3. Abrí PowerShell en la carpeta del proyecto.
4. Si Windows bloquea la ejecución de scripts en esta sesión, ejecutá:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   ```

5. Ejecutá el instalador:

   ```powershell
   .\instalar_sharbis.ps1
   ```

6. Descargá el modelo conversacional:

   ```powershell
   ollama pull llama3.2
   ```

7. Iniciá SHARBIS con doble clic en `iniciar_sharbis.bat`.

El instalador descarga el modelo pequeño de reconocimiento de voz en español de Vosk (aproximadamente 39 MB) y las dependencias Python. El modelo está publicado en el catálogo oficial de Vosk: https://alphacephei.com/vosk/models

## Cómo hablarle

- "SHARBIS, ¿qué hora es?"
- "SHARBIS, abrí YouTube."
- "SHARBIS, abrí Google."
- "SHARBIS, buscá en YouTube documentales de la Patagonia."
- "SHARBIS, explicame qué es una función cuadrática."
- "SHARBIS, apagáte."

También podés decir solamente "SHARBIS"; cuando responda "Te escucho", pronunciá tu orden.

## Seguridad y límites de esta etapa

- SHARBIS no ejecuta órdenes arbitrarias de PowerShell o CMD.
- Solo hay acciones explícitas y acotadas para abrir sitios y hacer búsquedas.
- No controla todavía todo Windows, no administra archivos y no inicia automáticamente con Windows.
- La detección continua usa reconocimiento de voz local, no un detector acústico dedicado de palabra clave. Por eso puede consumir más CPU y activarse de forma imperfecta en ambientes ruidosos.
- El audio de su propia voz puede interferir con el micrófono; se pausa la captura mientras responde.
- La memoria todavía es temporal: se pierde al cerrar el programa.

## Próximas etapas

1. Probar micrófono, activación y voz en tu PC real.
2. Mejorar el detector de activación y reducir falsos positivos.
3. Incorporar memoria persistente con controles.
4. Añadir herramientas de Windows con permisos y confirmación.
5. Crear una interfaz visual de escritorio.

## Tecnologías

- Python
- Vosk (reconocimiento de voz offline)
- SoundDevice (captura de micrófono)
- pyttsx3 (síntesis de voz local)
- Ollama (modelo conversacional local)
