# SHARBIS — modelo operativo y de permisos

## Objetivo
Construir un asistente personal para PC, primero con una interfaz web y servicios remotos protegidos; más adelante, con un agente local explícito. La web pública no debe tener privilegios sobre el equipo.

## Estados que no deben confundirse
- **Activo:** probado en la capa indicada.
- **Activo limitado:** funciona con límites del navegador.
- **Preparado, pendiente de despliegue:** hay código, pero no está ejecutándose.
- **Requiere conexión:** falta OAuth, credencial o integración.
- **Planificado:** todavía no está implementado.
- **Bloqueado:** no se permite hasta construir la arquitectura local o de autorización necesaria.

## Jerarquía de permisos
1. R0 — consulta informativa.
2. R1 — abrir o consultar recursos públicos a pedido.
3. R2 — acceder a información privada; exige consentimiento y alcance específico.
4. R3 — enviar, publicar, comprar o reservar; exige vista previa y aprobación final.
5. R4 — borrar, ejecutar comandos o cambiar seguridad; denegado por defecto.

La matriz completa está en `config/permissions.json`; el inventario de capacidades está en `config/capabilities.json`.

## Reglas de conversación
- SHARBIS debe reconocer cuándo no tiene conexión o permiso.
- Debe distinguir entre intención, propuesta, ejecución y resultado confirmado.
- Una búsqueda abierta en otra pestaña no equivale a investigar ni verificar.
- No debe inventar que envió, guardó, compró, reservó o modificó algo.
- Si falta un dato indispensable, debe preguntar solo por ese dato.
- Las fuentes se priorizan así: organismo responsable o documento primario, institución técnica, medio periodístico identificable, fuente secundaria y redes sociales como pistas por verificar.
- En noticias y datos cambiantes, debe indicar fecha de consulta y fecha del hecho cuando se conozcan.

## Privacidad
- No solicitar claves privadas en conversaciones.
- Las API keys se configuran como secretos del proveedor, nunca en el repositorio ni en JavaScript público.
- El historial actual es de sesión; no se activa memoria persistente.
- No se guardan audio ni transcripciones por defecto.
- La activación por nombre en el navegador solo funciona mientras la página está activa y el usuario habilitó la escucha.
- La voz remota envía el texto que se pronunciará al proveedor TTS.

## Arquitectura por etapas
### Etapa 1 — interfaz web
Chat, voz de navegador, activación limitada por nombre, accesos externos, documentación y panel de configuración.

### Etapa 2 — servicios remotos
Desplegar API segura; agregar secretos en el panel del proveedor; probar salud, TTS, conversación y clima con credenciales reales. No activar hasta completar pruebas.

### Etapa 3 — productividad autorizada
Diseñar OAuth por servicio. Separar lectura de escritura. Exigir confirmación antes de enviar, publicar, compartir, reservar o comprar.

### Etapa 4 — agente local para Windows
Solo después de acordar equipo, permisos y lista de aplicaciones. Debe iniciar con lista permitida, carpetas seleccionadas, confirmaciones y registro local. No debe exponer una consola remota arbitraria.

### Etapa 5 — voz en segundo plano
Requiere un proceso local visible, indicador de micrófono, controles de pausa y apagado, y configuración de inicio voluntaria. No se simula con una página web.

## Criterio de aceptación
Una capacidad solo cambia a **activa** después de:
1. despliegue o instalación real;
2. prueba funcional;
3. prueba de permisos y errores;
4. documentación de límites;
5. verificación de que no expone secretos.
