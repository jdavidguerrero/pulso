# Pulso · Guía de acceso

## En este Mac

1. Haz doble clic en **Iniciar.command** y deja la ventana abierta. Si ya está en marcha, entra en [Pulso](http://127.0.0.1:4381). También puedes ejecutar `node server.mjs` desde esta carpeta con Node 26. No hay paquetes que instalar.
2. Para el primer acceso, abre **datos/Manager.txt** o **datos/Artista.txt** según corresponda. Copia la dirección completa en el navegador del mismo Mac. Crea una contraseña personal de al menos 12 caracteres. El enlace se consume y el archivo se elimina. Reserva el otro para su titular. Para probar dos sesiones simultáneas usa perfiles distintos o una ventana privada.
3. En adelante entra por la dirección normal, selecciona tu cuenta e introduce tu contraseña. La sesión dura siete días. Usa **Salir** en equipos compartidos. Para apagar el servidor pulsa Control + C en la terminal.

Ambas cuentas pueden editar el proyecto compartido. El servidor identifica al autor de comentarios, valoraciones, versiones, cierres y resoluciones. No hay registro público. Guarda la carpeta datos en privado. Contiene los audios originales sin cifrado adicional, la base SQLite y los enlaces de activación pendientes. Con el servidor detenido, haz copias de seguridad de toda esa carpeta. Para restablecer una cuenta, detén el servidor y arráncalo con `node server.mjs Manager` o `node server.mjs Artista`. Esto invalida la contraseña y las sesiones de esa cuenta y genera otro enlace.

## Pulso 2.0 en cinco vistas

1. **Inicio.** Artista ve su estudio y próximas tareas. Manager ve la bandeja de escucha, bloqueos y trabajo por revisar. El cuestionario está en Primeros pasos y, al crear metas, en Herramientas del proyecto.
2. **Plan de 90 días.** En Inicio crea una meta con fecha de inicio. Al abrir Revisiones y tareas puedes añadir una tarea vinculada. También puedes asociar tareas existentes o un lote entero. El avance cuenta tareas hechas. La decisión de cerrar la meta es manual.
3. **Trabajo.** Desde Mi estudio inicia el temporizador, vincula tarea o track si te sirve y pausa cuando pares. Al finalizar registra resultado, bloqueo y próximo paso. También puedes anotar minutos sin reloj. Las sesiones cerradas son visibles para ambos.
4. **Escucha.** Desde Inicio del manager escucha la versión más reciente y despliega la anterior si existe. Comenta en el segundo actual, valora o crea una tarea desde el comentario. Aprobar cambia el track a Aprobado. Pedir ajustes abre la ficha para guardar la decisión y el siguiente paso.
5. **Reportes.** En Inicio selecciona semana o mes y una fecha de ese periodo. Revisa la vista previa y descarga TXT o JSON. El texto libre puede contener información sensible. Compártelo solo tras revisarlo.
6. **Importación.** En Tareas abre Plantillas e Importar plan JSON. Descarga el ejemplo, pega el contenido o carga un archivo. Revisa fechas y responsables, elige una meta si corresponde y confirma. Cancelar no crea registros. En Tareas, los cierres y revisiones están bajo Seguimiento, cierres y metas.

El menú principal conserva Inicio, Tareas, Música, Sets y ADN sonoro. La demo funciona en memoria. Para la versión real hay que reiniciar el servidor tras instalar el código y recargar el navegador. No hace falta restablecer cuentas.

## Primera sesión

-  **Tareas** reúne Kanban, Semana, Día y Calendario. Arrastra tarjetas entre columnas para cambiar de estado o entre fechas para reprogramar. En móvil desliza el tablero horizontalmente y toca el título para editar. Filtra por responsable o prioridad. El tablero muestra una semana o todas las fechas. El resumen inferior siempre incluye al equipo completo. La sección Prioridades permite elegir tres tareas prioritarias. Cada tarea figura en la semana de su vencimiento, de lunes a domingo en Bogotá. Pulsa el título de la tarjeta para editarla. El cumplimiento cuenta todas las tareas hechas sobre el total de la semana. Los otros indicadores son globales. Un track aprobado o publicado cuenta como terminado.
- **Música** permite crear una ficha y subir V1. Usa MP3 para máxima compatibilidad, hasta 300 MB por archivo. En Tareas aparecen las últimas versiones del artista sin comentario ni valoración del manager en las primeras cuatro etapas, además de todas las fichas en Revisión. Cambia la etapa manualmente después de decidir. Pulsa Comentar durante la reproducción o escribe 00:42. Pulsa el tiempo guardado para escucharlo. Tras subir V2, resuelve el comentario de V1 seleccionando V2.
- **Sets** permite crear una práctica y añadir una prueba por versión. La prueba aparece también en Música. Crea una tarea desde el feedback y ajusta su fecha y responsable.
- **ADN sonoro** permite guardar tus propios experimentos. Las sugerencias solo se añaden si las guardas.
- El tablero consulta cambios cada seis segundos. Para no interrumpir una escucha, formulario o historial abierto, puede aplazar la actualización. Recarga después de guardar si necesitas ver cambios inmediatamente.

## Para dos dispositivos fuera de la red local

La dirección 127.0.0.1 solo funciona en el equipo que ejecuta el servidor. Para uso remoto, instala los archivos de la aplicación en un servidor con Node 26, un volumen persistente privado y copias de seguridad. Mantén un único proceso detrás de un proxy HTTPS con certificado válido, límite de subida superior a 300 MB y soporte para solicitudes Range. Expón solo HTTPS y evita servir la carpeta como archivos estáticos. No publiques la carpeta datos. Ejemplo de arranque en el servidor, sustituyendo el dominio y la ruta por los reales.

```sh
ORIGIN=https://pulso.ejemplo.com DATA_DIR=/srv/pulso-privado node server.mjs
```

El proxy debe reenviar al puerto local 4381 sin cambiar el encabezado Origin. Para migrar, detén primero el servidor local y copia los datos por un canal seguro. Las cuentas activadas conservan su contraseña. En los enlaces pendientes sustituye la dirección anterior por el dominio HTTPS conservando todo desde #. Entrega cada enlace de forma privada a su titular. Antes de abrir el acceso remoto configura límites de peticiones y de almacenamiento y verifica las copias de seguridad. El alojamiento y el acceso desde teléfonos reales quedan por comprobar.

## Onboarding en Pulso

1. **Artista.** Abre Onboarding. Hay 27 preguntas en cuatro secciones. Pulsa Guardar borrador antes de cerrar. Al cambiar de sección también se guardan los cambios. Puedes dejar preguntas para la reunión.
2. **Entrega.** Al final de la cuarta sección pulsa Revisar entrega y Entregar al manager. Confirma. Si corriges después, la entrega anterior permanece visible hasta que confirmes otra.
3. **Manager.** Abre o vuelve a abrir Onboarding para revisar la última entrega. Acuerden qué se puede compartir. Desmarca las respuestas que deban quedar fuera en cualquiera de las secciones.
4. **Diagnóstico.** Pulsa Revisar exportación. Elimina nombres o enlaces privados en la vista previa y pulsa Descargar TXT. Puedes adjuntar esa copia al chat. Pulso no la envía ni adjunta audios. La selección y cambios en la copia no alteran el original.

La privacidad del borrador se aplica entre cuentas de la app. La base de datos y las copias locales contienen las respuestas sin cifrado adicional. Protege el equipo y los TXT. Ante un conflicto, conserva tus cambios y vuelve a abrir el panel. La entrega no cierra tareas ni crea metas automáticamente.

## Plantillas de trabajo

En Tareas, ambas cuentas pueden abrir Plantillas. Elige Inicio del proyecto para el cuestionario y las primeras escuchas. El cuestionario está en Onboarding. También puedes elegir producción, ADN sonoro, preparación de set, validación, práctica en Theatron, contenido, DJ Support, lanzamiento o evaluación mensual.

1. Elige el día de inicio. Si lo cambias, las fechas se desplazan juntas, incluso las que ajustaste individualmente. Puedes vincular todo el grupo a una meta, track o set existente.
2. Edita el texto, responsable, fecha y prioridad de cada tarea. Quita las que no apliquen o añade otras. Hay un máximo de tres prioridades por semana entre ambas cuentas. Si ya existe una tarea con el mismo título, fecha, responsable y vínculos, edítala o quita la copia.
3. Pulsa Asignar tareas para crear las tarjetas pendientes compartidas. Cancelar descarta el borrador. Los cambios afectan solo a esta asignación y las plantillas se pueden volver a usar. Si se interrumpe la conexión, revisa las tarjetas ya guardadas antes de reintentar.
4. La vista Semana abre la fecha de la primera entrega. Avanza a la siguiente semana si hay vencimientos posteriores. Toca cada título para editarlo o cambiar sus vínculos.

## Acceso desde Vercel

Abre [Pulso web](https://pulso-seven-rho.vercel.app/) con el correo y la contraseña de tu cuenta de Supabase Auth. La sesión se guarda en la pestaña. Usa Salir al terminar. La cuenta recibe su rol desde la base. Los enlaces de activación del Mac solo sirven para SQLite. La web abre un espacio independiente, sin copiar archivos ni respuestas locales.

Para el primer acceso web, abre **Activar mi cuenta**, pega únicamente tu código privado y escribe dos veces una contraseña de al menos 12 caracteres. Si falla al guardar después de validar el código, reintenta en esa pestaña. Descarta el archivo tras usarlo. En adelante usa tu correo y contraseña. Si el código vence, solicita otro al administrador.

Para el alta, el administrador genera una invitación individual por usuario con Supabase Auth Admin generateLink de tipo invite y entrega el valor hashed_token de forma privada. El código acredita acceso a esa cuenta. Mantenlo fuera del repositorio y de los registros. La aplicación lo canjea con verifyOtp y luego guarda la contraseña con updateUser. Desactiva el registro abierto en Authentication si está habilitado. No asignes roles por orden de registro. Confirma la identidad de cada titular y sustituye los dos UUID en el editor SQL privado antes de ejecutar una sola vez.

```sql
insert into pulso.members(uid,actor) values
  ('UUID_MANAGER','Manager'),
  ('UUID_ARTISTA','Artista');
```

Las dos cuentas pueden escuchar los audios del proyecto. Usa MP3 de hasta 50 MB por archivo en la web. Las URL firmadas de reproducción duran una hora. Vuelve a abrir la ficha para renovarlas. Conserva copias independientes de los originales. Antes de usar material real, prueba con un archivo ficticio y comprueba que el manager solo vea el cuestionario tras la entrega.
