# Seguridad y permisos de SHARBIS

## Modelo actual (fase online)

| Capacidad | Política |
|---|---|
| Micrófono | El navegador solicita permiso; la escucha solo empieza por acción del usuario. |
| Voz de salida | Puede silenciarse; ElevenLabs requiere backend seguro. |
| Abrir sitios externos | Solo por una orden o un control explícito. |
| Lectura/escritura de archivos locales | No permitida desde GitHub Pages. |
| Ejecutar comandos del sistema | No permitido. |
| Memoria persistente | Desactivada; no se guardan conversaciones en esta fase. |
| Claves API | Prohibidas en HTML, JavaScript, JSON público y commits. |

## Niveles futuros de autorización

1. **Consulta:** leer fuentes públicas y resumir con enlaces.
2. **Acción web:** abrir una URL o realizar una búsqueda solicitada.
3. **Acción local reversible:** solo con agente de escritorio y confirmación.
4. **Acción sensible o destructiva:** confirmación explícita por acción; nunca ejecutar órdenes arbitrarias recibidas desde una página web.

## Reglas de implementación

- Aplicar mínimo privilegio a cada servicio y workflow.
- No permitir ejecución dinámica de código, shell remota ni comandos arbitrarios desde la interfaz web.
- Validar entradas y limitar tamaño/frecuencia de solicitudes.
- Registrar errores técnicos sin almacenar audio ni conversaciones privadas.
- No activar memoria sin una decisión explícita y controles de borrado.
- No guardar secretos en el repositorio. Rotar inmediatamente cualquier clave expuesta.

## GitHub Actions

El workflow de validación usa contents: read. No necesita permisos de escritura para validar archivos.


## Backend remoto

Las rutas de servidor exigen un token privado, restringen CORS al origen de GitHub Pages y aplican límites básicos de frecuencia. Las claves de proveedores viven solo en variables de entorno del backend. El navegador recibe únicamente audio o texto y metadatos de estado. El historial no se persiste en servidor; OpenAI Responses se invoca con `store: false`.
