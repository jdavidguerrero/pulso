# Pulso

Espacio privado de gestión musical para un artista y su manager. Incluye Kanban, agenda semanal y diaria, calendario, plantillas, catálogo con versiones de audio, comentarios por segundo, pruebas en sets y ADN sonoro.

## Inicio

Con Node.js 26 ejecuta `node server.mjs` desde la raíz del proyecto. En macOS también puedes abrir `Iniciar.command`. La primera ejecución genera dos enlaces personales de activación en la carpeta privada `datos/`.

Consulta la [guía de acceso y configuración](LEEME.md) para activar las cuentas, guardar copias de seguridad y configurar el acceso remoto. El servidor usa SQLite y archivos locales. Necesita almacenamiento persistente.

## Demo

Abre `demo/Demo.html` en el navegador. Usa datos ficticios y audio sintético. Los cambios se descartan al recargar. Para regenerarla después de editar la interfaz ejecuta `node demo/build.cjs`.

## Verificación

Ejecuta `node --test test.mjs` para probar el acceso privado y la persistencia de tareas entre cuentas en una carpeta temporal.
