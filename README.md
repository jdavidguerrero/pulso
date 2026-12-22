# Pulso 2.0

Inicio por rol con plan de 90 días, reloj de trabajo, bandeja de escucha y reportes TXT/JSON. Las plantillas y los planes JSON comparten una revisión previa y una asignación transaccional. Consulta LEEME.md y, en el SSD, ../documentacion/04-pulso/Pulso-2.md.

Espacio privado de gestión musical para un artista y su manager. Incluye onboarding con borrador privado y entrega al manager, Kanban, agenda semanal y diaria, calendario, plantillas, catálogo con versiones de audio, comentarios por segundo, pruebas en sets y ADN sonoro.

## Inicio

Con Node.js 26 ejecuta `node server.mjs` desde la raíz del proyecto. En macOS también puedes abrir `Iniciar.command`. La primera ejecución genera dos enlaces personales de activación en la carpeta privada `datos/`.

Consulta la [guía de acceso y configuración](LEEME.md) para activar las cuentas, guardar copias de seguridad y configurar el acceso remoto. El servidor usa SQLite y archivos locales. Necesita almacenamiento persistente.

## Demo

Abre `demo/Demo.html` en el navegador. Usa datos ficticios y audio sintético. Los cambios se descartan al recargar. Para regenerarla después de editar la interfaz ejecuta `node demo/build.cjs`.

## Verificación

Ejecuta `node --test test.mjs` para probar acceso, onboarding, metas, lotes y reloj en una carpeta temporal.

## Vercel y Supabase

El despliegue web ejecuta `npm ci` y `npm run build` y publica únicamente dist. El cliente de cloud/client.js usa Supabase Auth, la función pulso_api de PostgreSQL y Storage. Solo incluye la clave publicable. La política de seguridad de vercel.json limita la conexión al proyecto configurado. El servidor de SQLite permanece disponible en local y mantiene datos independientes.

La migración de supabase/migrations se aplica una vez con Supabase CLI al proyecto autorizado. Para validar con datos ficticios usa `npm test` con Node 26 y las herramientas de PostgreSQL 16 en PATH. cloud/test.mjs crea un clúster temporal sin TCP y simula Auth y Storage. Nunca ejecutes cloud/fixture.sql o cloud/test.sql contra la base real. Las validaciones de server.mjs y PostgreSQL deben evolucionar juntas.
