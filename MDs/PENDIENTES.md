# Pendientes

Lo que falta hacer o probar en la app. Cuando algo se resuelve, se borra de acá y se cuenta en `ACTUALIZACIONES.md`. Los pendientes del backend están en el `PENDIENTES.md` de BACKEND_MELODIKA.

## Lo que sigue

## Probar: arreglos de tus notas (2026-12-24)
- Con guitarra: afinar (que la 1ra no apruebe la 6ta, ni al revés) y mirar el mástil, el riff y la cejilla con la 1ra arriba (diestro y zurdo).
- Cambios de acordes: una sola consigna "Cambio A ↔ B". En una canción, "Siguiente" para pasar.
- **Recompilar antes** (`npm run android` y EAS para iOS): hay un paquete nuevo, `expo-clipboard`; sin recompilar la app se cierra al abrir.
- Agregar amigo: "Copiar solo el link" y pegarlo; "Compartir invitación" manda mensaje y link.
- Aprender una canción: sin tocar bien no avanza; a los 20 s aparece "Siguiente".
- Saltear una clase y entrar al curso siguiente: aviso con [Seguir] y [Ir a la clase].
- Campanita (Inicio y Cursos): con solicitud, mensaje nuevo y clase pendiente; tocar cada una. Con muchas, que se deslice. Sin nada, el aviso de vacío.
- Modo avión: el cartel amarillo ya no tapa el título. "Nuevo perfil" sin octágono gris. Chat de grupo: la lista de miembros usa todo el alto. Crear perfil: "Género (opcional)".

## Probar: cambios antes de publicar (2026-12-25)
- **Recompilar antes** (`npm run android` y EAS para iOS): se actualizaron paquetes (entre ellos React Native y las pantallas de navegación).
- Recorrido general: abrir la app, iniciar sesión (con Google también), navegar y volver atrás (con el gesto en iPhone), el menú, una clase con micrófono y el chat.
- Registro: la casilla abre los términos y la política de privacidad. Menú → Soporte → "Política de privacidad" abre la página.
- "Algo se rompió": para verlo, agregar un momento `throw new Error('prueba')` al principio de una pantalla, entrar, tocar [Reintentar] y borrar la línea.
- En el celular Android, Ajustes → Apps → Melodika: ya no figura "Mostrar sobre otras apps". Ver que la app de desarrollo siga abriendo.
- Tutorial: el paso "Soporte" del menú sigue iluminando bien con la opción nueva.

## Probar: aceptar los términos (2026-12-25)
- La migración 025 ya está aplicada (2026-12-25).
- Cuenta nueva (email y Google): aparece "Antes de empezar" antes de elegir o crear perfil. Sin marcar la casilla, [Aceptar] no anda. Los dos enlaces abren.
- Cuenta que ya existía: aparece una sola vez. Cerrar y abrir la app: no vuelve.
- Ya aceptados, abrir en modo avión: entra. Cuenta que no aceptó, con el backend apagado: error con [Reintentar] y [Cerrar sesión].
- Con un link de invitación pendiente: después de aceptar, elegir perfil muestra la invitación.

## Para mañana (arrancar por acá)
- **Tutorial de bienvenida en iOS:** hay un problema con cómo anda el tutorial en iPhone (el usuario lo vio al probar). Testearlo en iOS (build con EAS) y encarar desde ahí: ver qué falla exactamente (hueco iluminado, menú dentro del `Modal`, toques, manito, cartelitos) y cómo se comporta distinto que en Android. Probar los dos recorridos (con y sin guitarra) y "Ver el tutorial" desde Soporte.
  - **Probar con el simulador de iOS en la nube de EAS** (skill `eas-simulator`, de Expo): ver si la cuenta de Expo lo tiene habilitado y si tiene costo antes de usarlo. Sirve para ver cómo se dibujan el tutorial y el menú sin iPhone; el micrófono y el tacto igual se prueban en el iPhone. Esta compu es Windows: iOS no se compila acá.
  - **Revisar el código buscando diferencias entre iOS y Android:** el `Modal` del menú (`SideMenu`), sombras y elevación de la capa del tutorial (`CapaTutorial`), `measureInWindow` (medición del hueco), barra de estado y zonas seguras.

## Probar en el celular (lo prueba el usuario)
- **Montserrat en títulos y Lato en textos (recompilar antes: `npm run android` y EAS para iOS):** que la letra se vea igual en iPhone, el Motorola y otro Android, con los títulos en negrita. Montserrat es más ancha que la letra del sistema: revisar textos cortados, con "…" o en dos líneas en lugares apretados: botones del encabezado (menú, Volver), chips de XP y racha, campanita, tarjetitas de Logros, Progreso y Ranking de Inicio, tarjeta "Seguir aprendiendo", números de las cuerdas en el mástil, botones de las clases (Saltear, Siguiente, menú de pausa, "No me sale"), el menú lateral, los cartelitos del tutorial, la tarjeta del curso actual en Cursos y los botones de "Reintentar". Revisar también los campos de texto (login, registro, buscadores, chat) y el número de la animación de la racha.
- **Ajustes del 2026-12-22 (recompilar antes: `npm run android` y EAS para iOS, por la fuente nueva):**
  - Tutorial: el marco amarillo y lo iluminado coinciden, con esquinas redondeadas; en Android, sin rayas de luz al pasar de un paso a otro. Paso 23 ("En pausa"): el menú queda centrado y el cartelito al costado, más angosto, sin taparlo.
  - Encabezados: el título centrado en todas las pantallas (Inicio, Cursos, Canciones, Grupos, Mi perfil…); en Cursos sin "Hola"; en Inicio el saludo sin manito.
  - Tutorial en el menú lateral: el cartelito siempre a la derecha del menú, bajando hasta cada opción (pasos 8 a 15).
  - "¿Salir del tutorial?" en todos lados (iPhone y Android): "Saltear tutorial" en cada paso (también en el menú lateral, pasos 8 a 15), la invitación a la clase de muestra, "atrás" en "Tocá cualquier cuerda", el gesto de volver del iPhone en Cursos, la clase y la clase de muestra. Con [Seguir con el tutorial] sigue donde estaba; con [Salir] termina (y si era un gesto de volver, recién ahí vuelve).
  - En la primera clase con guitarra, "Siguiente" en "Qué hacer" pasa la clase a la afinación sola.
  - Con el iPhone apaisado (isla a la izquierda y a la derecha): ningún cartelito queda debajo de la isla.
  - Menú, Volver, campanita, XP y racha del mismo alto (chicos, como antes la campanita); las tarjetitas de Logros, Progreso y Ranking con el texto adentro.
- **Lecciones tras el refactor de `LeccionScreen`:** terminar una lección, saltear, pausa, "No me sale" en la cejilla y error de guardado con "Reintentar" (todo igual que antes, con guitarra).
- **"¿Quién va a tocar hoy?"** con el servidor caído (error 5xx): ya no aparece "Cerrar sesión", solo "Reintentar". Sin internet o con sesión vencida el botón sigue.
- **Build de desarrollo** (`eas build --profile development`): ahora es un development client; y `expo-system-ui` instalado (probar el color de fondo en Android).
- **Mensajes nuevos en grupos (con dos celulares):** con Inicio abierto en uno, que el otro mande un mensaje: en unos 15 s el grupo sube al primer lugar, con el puntito rosa y el texto en negrita. Al abrir el chat y volver, el puntito se apaga. Lo mismo en Comunidad → Grupos. Un mensaje propio no debería dejar puntito.
- **Ajustes de Inicio, Mi perfil y menú (Fase 1):**
  - Menú → cada pantalla tiene ← y vuelve a Inicio; Mi perfil → Editar perfil → ← vuelve a Mi perfil; en Cursos, ← vuelve a Inicio.
  - Que no haya dos botones de volver en Canción, Agregar amigo, chat de grupo, invitación de amistad, perfil público y ranking del grupo.
  - Inicio: el aviso de notificaciones aparece solo con solicitudes; la tarjeta "Seguir aprendiendo" llena la altura.
  - Menú: tocar la foto ("Ver mi perfil") abre Mi perfil. En el tutorial, el paso "Tu perfil" ilumina bien la cabecera.
  - Mi perfil: "Mis amigos" abre Solicitudes; "Cerrar sesión" (botón rojo) pide confirmación.
  - "Tus grupos" en Inicio carga sin "Tuvimos un problema de nuestro lado" (reiniciar el backend, ver "Errores encontrados").
- **Inicio nuevo y Mi perfil (rama `inicio-y-perfil`):**
  - Elegir perfil abre Inicio; [Seguir] abre el mapa del curso actual y "atrás" vuelve a Inicio; [Ver cursos] abre la lista.
  - Saltear una clase y volver a Inicio: aparece la franja amarilla; [Más tarde] y [Vamos].
  - Aviso de notificaciones con y sin solicitudes; tocar un grupo abre su chat; sin grupos, "Crear grupo".
  - Tarjetitas de Logros, Progreso y Ranking (con y sin rankings) y "atrás" a Inicio.
  - Menú: tocar la foto o "Mi perfil"; cada tarjeta de Mi perfil; Editar perfil → Guardar vuelve a Mi perfil; Cerrar sesión pide confirmación.
  - Terminar un curso → "Volver a los cursos" lleva a Cursos. Progreso → "Continuar con el curso".
- **Tutorial de bienvenida (adaptado al Inicio nuevo):**
  - Perfil nuevo **con guitarra**: bienvenida → "Tocá cualquier cuerda" → cartelitos de Inicio (XP, racha, campanita, Seguir aprendiendo, avances, Comunidad y amigos) → menú (el recuadro pasa por Mi perfil, Inicio, Cursos, Mis avances —se abre solo—, Canciones, Afinador, Comunidad y Soporte) → [Seguir] → "Tu primera clase" → afinar.
  - Perfil nuevo **sin guitarra**: lo mismo hasta el menú → [Ver cursos] → tocar el curso → "Las clases" → invitación a la clase de muestra. Al cerrar la tarjeta final vuelve a Inicio y ahí pide el micrófono (una sola vez).
  - Con el curso sin cargar (modo avión al llegar a Inicio): "Seguir aprendiendo" y los pasos que llevan a Cursos se saltean y el recorrido sigue en el menú. Con guitarra, sin [Seguir] termina en la tarjeta final.
  - Que el recuadro ilumine bien la cabecera del menú, "Mis avances" abierto (con sus 3 opciones adentro) y la columna derecha de Inicio (aunque sea alta).
  - "Atrás" de Android adentro de Inicio a mitad del tutorial pregunta "¿Salir del tutorial?".
  - Con guitarra hasta afinar, y después entrar a "Las 6 cuerdas": el consejo de la pausa aparece una sola vez.
  - Sin guitarra hasta la clase de muestra: no pide el micrófono hasta volver a Inicio y no suma XP. Las notas arrancan recién en "Mirá cómo avanza". La pausa de la muestra y el último cartelito ("Terminar").
  - Que no parpadee al abrir el menú y que el recuadro vaya opción por opción.
  - "Ver el tutorial" desde Soporte, estando en Inicio y en otra pantalla.
  - "Atrás" y "Saltear tutorial" adentro del menú, de la clase y de la muestra.
  - Modo zurdo en la muestra.
  - Sin internet al llegar a Inicio, y con un link de invitación pendiente.
- **Logros por categorías:** se ven los cuatro títulos, se desliza bien y tocar una tarjeta abre su detalle.
- **Podio en "Mis rankings":** elegir cada ranking, [Ver ranking completo] y volver; con 1, 2 y más de 3 participantes; yendo primero y fuera del podio; sin internet; y que entre bien en un celular chico.
- **Ranking:** sin rankings, el aviso "Todavía no estás en ningún ranking" se ve en el medio.
- **Perfil:**
  - Editar perfil sin internet: aparece "Reintentar" y, al volver internet, carga.
  - Crear y editar perfil; cambiar solo el nombre y ver que la foto sigue.
  - Ya no aparece el aviso de "keys" repetidas al editar el perfil.
- **Instalación limpia:** el permiso del micrófono aparece en Inicio (no en el inicio de sesión) y, si se omite, de nuevo al entrar a una práctica. Con un perfil nuevo, nunca dos ventanas juntas (sobre todo en iPhone).
- **Link de invitación** con la app cerrada y abierta.
- **Sin conexión:** modo avión en Inicio, rankings, solicitudes y perfil público. Backend apagado con pantallas que no estaban cargadas (el 17/12 solo se vieron pantallas ya cargadas: Inicio avisa, Ranking y Solicitudes no).
- **"Atrás" de Android** desde Canciones y Afinador (las otras 12 pantallas del menú ya se probaron).
- Terminar una lección que suba la racha (animación).

## Con una guitarra
- Práctica, ritmo, afinador y tocar una canción reconocen bien notas, acordes y golpes.
- La 1ra cuerda va arriba y la 6ta abajo en todos los mástiles (diestro y zurdo).
- Consejos tras 3 errores (sin números de traste, y volver a pulsar mal cuenta como otro intento).
- Clases de cambios de acordes ("cambios perfectos") y la cejilla ("¿Te salió?" / "No me sale").
- Clases salteadas que quedan pendientes y la franja de Inicio ("¿Probamos … de nuevo?").
- "Saltear" en la vista inmersiva: cartelito a los 20 s y menú bloqueado en los cambios.
- Riff y ritmo cambiando de app en el medio; una canción esperando 6 minutos para que vuelva a medir el ruido.

## Con dos celulares y dos cuentas de prueba
- Chat de grupo: salir, mandar más de 50 mensajes y volver; bloquear y desbloquear; sacar a alguien con el chat abierto.
- Denunciar y bloquear, y que llegue el mail.

## En iPhone (con EAS)
- Franja del teclado en el chat (con "Listo") y en las ventanas de grupo, ranking y denuncia.
- Diagrama de un acorde en una canción.
- Modo avión, teclado y pantallas en general.
- Iniciar sesión con Google.

## Errores encontrados sin arreglar
- "Tus grupos" (Inicio) y "Cómo me ven" dieron error 5xx en el celular. El backend probó esas dos rutas contra la base real y andan; lo más probable es que el servidor se reiniciara solo (el `--watch` miraba `node_modules`, ya se cambió a `src/` y `.env`) o que hubiera un proceso viejo en el puerto 3000. Cortar `npm start` del backend y volver a arrancarlo; si sigue, pasarle al chat del backend el perfilId, la hora y la línea de error de su terminal.
- Al entrar con Google, dice "Ir a vfjyxlggrwqwavokuqfe.supabase.co" en vez de Melodika.

## Cuentas y correos
- Eliminar desde la web una cuenta de Google y una cuenta sin confirmar.
- Correos de contacto y denuncia: desde la PC de Fede los frena Avast. Probar desde otra PC o con el análisis de correo saliente de Avast apagado.
- El correo de recuperar contraseña llega con el asunto en inglés, "Reset your password" (se cambia en Supabase → Authentication → Email Templates).
- Supabase → Authentication → Email OTP Expiration: 70 minutos o menos.
- Borrar lo que quedó de las pruebas del 17/12: dos cuentas sin confirmar (terminadas en `+b1217` y `+c1217`) y el "Grupo Prueba 1217", si el backend no borra los grupos sin miembros.

## Pedidos del usuario para hacer después

## Código para ordenar
- Carpetas que ya cumplen la regla de subdividir: `src/hooks/` tiene 3 de Inicio (`useInicio`, `useAvisoPendiente`, `useNotificaciones`); proponer `hooks/inicio/`.
- Repeticiones chicas (5 a 7 líneas) que quedan: `CancionStep`/`PracticeStep`, `RecuperarPassword`/`Register`/`Login`, `CrearGrupo`/`DatosGrupo`, los dos rankings, `RiffStep`/`RitmoStep`.

## Antes de lanzar
- Texto de términos de uso y política de privacidad: la app ya los enlaza, pero las páginas siguen en borrador.
- Servicio de registro de errores: se dejó afuera por ahora (decisión del 2026-12-25).
- `src/config/api.js`: `SERVER_URL` tiene que ser `https://api.melodika.app/api` (hoy cada rama apunta a la compu de alguien).
- Quitar los respaldos para el servidor viejo, cuando se confirme la versión publicada.

## Mejoras para más adelante
- Paginar los listados (solo el chat lo tiene; necesita backend).

## Cuando se publique el backend en Render
- **Link de invitación** (recordárselo al usuario cuando diga que se está publicando): hoy es `melodika://` y no se puede tocar en WhatsApp ni abrir en el navegador; con el dominio publicado tiene que ser un link `https` (backend y app).
- Los enlaces de los correos van a `https://api.melodika.app`, que todavía no existe (`MDs/despliegue.md` del backend).
- `SUPABASE_SERVICE_KEY` en Render (sin ella, toda foto nueva da "No pudimos guardar la foto…"), y probar desde ahí los correos de contacto y denuncia.

## Decidido no hacer por ahora
- La web no es prioridad (decisión de 2026-12). Quedan anotados por si se retoma: al crear un perfil aparece "Tocá cualquier cuerda" con el aviso de que no hay micrófono; en Canciones, el corazón es un botón dentro de otro botón (HTML no válido).
