# Actualizaciones del frontend

Solo cambios de la app (este repo). Lo más nuevo va arriba. Cada entrada lleva fecha y hora. Los cambios del backend están en el `ACTUALIZACIONES.md` de BACKEND_MELODIKA.

## 2026-12-16 18:45 · Guitarra simulada, unión con main y correos (solo pruebas, sin cambios en la app)
Todo desde la PC, en la versión web. **En un celular no se probó nada.**

**Anduvo bien**
- [x] Guitarra con sonido generado por computadora: las 58 lecciones se completan tocando bien. En una muestra de 4 lecciones, tocando mal o sin tocar no avanzan, y con ruido suave de fondo se completan.
- [x] Permiso del micrófono (simulado): aceptar, negar y bloqueado. Afinador (se probaron las primeras cuerdas). Pausar y reanudar una canción.
- [x] Correos reales: confirmar cuenta, reenviar, recuperar contraseña y eliminar la cuenta desde la web. Cada enlace sirve una sola vez. Las páginas se abrieron en el backend local.
- [x] Unión con `main` en una copia aparte: tests 396/396, compila para web y Android, y pasan perfil, grupos, chat, ranking y 5 lecciones. El registro nuevo frena a menores de 13, y el backend unido lo acepta (39 de 40 pruebas contra la base real: solo falla el correo de contacto, por Avast). Quedó en la rama `union-main` de los dos repos.

**Hay que resolver antes de publicar**
- [ ] **Los enlaces de los correos no abren:** van a `https://api.melodika.app`, que todavía no existe. Falta publicar el backend en Render y crear el registro `api` en el dominio (`docs/despliegue.md` del backend).
- [ ] `src/config/api.js`: `main` apunta al ngrok de un compañero y esta rama a la IP de Fede. Para publicar tiene que ser `https://api.melodika.app/api`.
- [ ] El correo de recuperar contraseña llega con el asunto en inglés, "Reset your password" (se cambia en Supabase → Authentication → Email Templates).

**Pendiente para cuando haya celular**
- [ ] Recompilar la app (trae NetInfo) y repetir las prácticas, el ritmo, el afinador y una canción con guitarra y micrófono reales.
- [ ] "Atrás" de Android, modo avión, teclado y pantallas en iPhone.
- [ ] Entrar con Google, y eliminar desde la web una cuenta de Google.

**Pendiente de configuración**
- [ ] Render: `SUPABASE_SERVICE_KEY`, y probar desde ahí los correos de contacto y denuncia.
- [ ] Supabase: Email OTP Expiration en 70 minutos o menos.

## 2026-12-16 16:45 · Prueba en el navegador y arreglos
Se probó la app en versión web (Chromium, tamaño de celular apaisado): primero con respuestas simuladas y después **contra el backend y la base reales**, con cuentas de prueba ya borradas y dos navegadores a la vez. Lo tildado en la lista de abajo se probó así; **en un celular todavía no**.

**Falla sin resolver**
- [ ] **Los correos de contacto y denuncia no salen desde la PC de Fede**: Avast intercepta la conexión con Gmail y la firma con un certificado no confiable. La denuncia se guarda igual; el formulario de contacto muestra error. Probar desde otra PC o con el análisis de correo saliente de Avast apagado, y otra vez en Render antes de publicar.

**Corregido**
- **Al crear un perfil y después editarlo, volvía a "¿Quién va a tocar hoy?" sin el perfil nuevo** (también en el celular; los datos estaban bien). Ahora vuelve a Cursos (`CreateUserScreen.js`).
- Después de crear un grupo, "Volver" lleva a "Mis grupos" y no al formulario vacío (`GruposScreen.js`).
- **Web: no se podía crear un perfil.** El campo de fecha de nacimiento no abría nada. Ahora usa el selector de fecha del navegador (`DatePickerField.js`). Android e iPhone siguen igual.
- **Web: el cartel "Sin conexión" no aparecía** al cortarse internet. En web ya no se usa NetInfo, sino los avisos del navegador (`api/queryClient.js`).
- **Ranking de grupo en pantallas angostas:** el título quedaba en "R.". Con menos de 820 de ancho, los botones van en una fila debajo (`RankingGrupoScreen.js`).
- "Nuevo perfil" salía cortado en la elección de perfil (`ProfileAvatar.js`).
- El mapa del curso decía "Practica", sin tilde (`leccionesService.js`).
- El lector de pantalla decía "1 solicitudes pendientes" (`HeaderHome.js`).

**Anduvo bien con datos simulados**
- Editar perfil: solo foto, solo país, solo zurdo y privacidad (manda solo lo que cambió); quitar foto, país y género; "Guardar" apagado sin cambios; si falla, no se pierde lo escrito.
- Crear perfil con y sin género, y con foto. Eliminar perfil.
- Campanita: cuenta, baja al aceptar y se actualiza sola pidiendo solo el número. Sitio web: abre melodika.app.
- Chat: no duplica, llegan solos los mensajes ajenos, trae los anteriores y conserva el texto si falla el envío. La lista dice "Usuario eliminado: Mensaje eliminado".
- Errores del servidor, sin conexión y cuenta nueva sin datos.

**Para decidir (sin tocar)**
- [ ] Web: al crear un perfil aparece "Tocá cualquier cuerda para comenzar" con el aviso de que no se puede usar el micrófono. Convendría no mostrar esa ventana en web.
- [ ] Chat de grupo: en un celular apaisado la lista de miembros casi no se ve, porque los tres botones ocupan el panel.
- [ ] Web: en Canciones, el corazón es un botón dentro de otro botón (HTML no válido, aviso en consola).

## 2026-12-15 22:30 · PUNTO DE CORTE: probar antes de seguir
Acá se frena el código nuevo y se prueba todo. Ramas: `editar-perfil-y-tests` en la app (ya subida a GitHub, falta unirla a `main`); en el backend, `fotos-storage` (sale de `editar-perfil-y-tests` y suma las fotos en Supabase Storage). Usar solo cuentas de prueba.

**Antes de probar**
- [ ] Recompilar la app (`npm run android`): la app instalada vieja no tiene NetInfo.
- [ ] Supabase → Authentication → Email OTP Expiration: 70 minutos o menos.
- [ ] Backend corriendo con la rama `fotos-storage`. Las migraciones 022 y 023 y el pase de fotos a Storage ya están hechos.
- [x] `SUPABASE_SERVICE_KEY` en el `.env` del backend (la clave secreta de Supabase que permite guardar fotos).
- [ ] `SUPABASE_SERVICE_KEY` en Render, antes de publicar: sin ella, toda foto nueva da "No pudimos guardar la foto…".

**Editar perfil**
- [x] Cambiar solo la foto, solo el país, solo zurdo: guarda.
- [x] Quitar la foto, vaciar el país y poner "Sin especificar" en Género; salir y volver a entrar: quedan vacíos.
- [x] Abrir sin tocar nada: "Guardar" apagado.
- [x] Cambiar la privacidad: se guarda.
- [x] Perfil con nombre ofensivo viejo (cargado en la base): cambiar la foto y que guarde.
- [x] Crear un perfil nuevo con y sin género.

**Fotos** (ahora se guardan como archivos en Supabase Storage; las listas traen la dirección)
- [x] Crear un perfil con foto: se ve, y en Supabase → Storage → `fotos/perfiles` aparece el archivo.
- [x] Cambiar la foto del perfil: se ve la nueva y el archivo viejo desaparece del depósito.
- [x] Quitar la foto ("Quitar"): queda la inicial y el archivo desaparece.
- [x] Editar otro dato sin tocar la foto: la foto sigue y no se sube nada nuevo.
- [x] Cambiar y quitar la foto de un grupo: lo mismo que con el perfil.
- [x] Amigos, solicitudes, ranking del grupo, grupos y menú lateral muestran las fotos.
- [x] Los 6 perfiles que tenían foto antes del pase a Storage la siguen mostrando.
- [x] Eliminar un perfil y una cuenta con foto: sus archivos desaparecen del depósito.
- [x] Sin la clave (sacarla un momento del `.env` y reiniciar): al cambiar la foto aparece "No pudimos guardar la foto. Probá de nuevo en un rato." y no cambia nada más.

**Campanita y menú**
- [x] Desde otra cuenta, mandar una solicitud: la campanita la cuenta en menos de 30 s; al aceptarla, baja.
- [x] Menú lateral → sitio web: abre melodika.app.

**Eliminar cuenta desde la web**
- [x] Con su propio enlace, borra (probado el 15/12).
- [x] Un enlace de "confirmar cuenta" o de "recuperar contraseña" en `/eliminar-cuenta`: no borra.
- [ ] Cuenta de Google y cuenta sin confirmar.

**Correos**
- [x] Confirmar cuenta y recuperar contraseña (desde la PC, ver 2026-12-16 18:45).
- [ ] Correos de denuncia y contacto.

**Con dos celulares** (ver también la entrada "PENDIENTE: probar antes de lanzar" del 07/12)
- [ ] Chat de grupo, mensajes de quien elimina su perfil o cuenta, denunciar y bloquear (y que llegue el mail).

**Otros**
- [ ] Sin conexión: modo avión, backend apagado, cuenta nueva sin datos, versión web.
- [ ] Iniciar sesión con Google.
- [ ] Android: "Atrás" desde las pantallas del menú. Ranking en pantallas angostas.
- [ ] iPhone (con EAS): franja del teclado en el chat y diagrama de acorde.
- [ ] Con la guitarra: práctica, ritmo, afinador y tocar canción.

Lo que salga mal se anota acá debajo de cada punto y se arregla antes de seguir con lo nuevo.

## 2026-12-15 22:00 · La campanita pide solo el número de solicitudes
- **Antes:** cada 30 s, mientras la pantalla de inicio estaba visible, se bajaba la lista entera de solicitudes (con las fotos de cada persona) solo para contarlas.
- **Ahora:** usa `GET /perfiles/:id/solicitudes/conteo`, que responde `{ recibidas: n }`. La pantalla de Solicitudes sigue pidiendo la lista completa.
- **Archivos:** `config/api.js` (`solicitudesConteo`), `services/social/amistadesService.js` (`obtenerConteoSolicitudes`), `hooks/useConsultas.js` (`useConteoSolicitudes`; `useSolicitudes` ya no tiene intervalo) y `screens/aprender/HomeScreen.js`.
- **Caché:** la clave es `['solicitudes', perfilId, 'conteo']`. Como empieza con `solicitudes`, al aceptar, rechazar, enviar o bloquear el número se actualiza solo.
- **Fotos:** las fotos pasan a Supabase Storage del lado del backend (las listas van a traer una dirección en vez de la foto entera). La app ya muestra los avatares con `expo-image`, que guarda las fotos en el celular, así que no necesita cambios para eso. Paginar las listas queda para más adelante.
- **Vista previa de la foto:** `components/form/campos/AvatarPicker.js` pasa a usar el `Image` de `expo-image`, como el resto de los avatares.
- **Probar:** desde otra cuenta, mandar una solicitud y ver que la campanita la cuente en menos de 30 s; aceptarla y ver que baje.

## 2026-12-15 21:10 · El menú abre el sitio web nuevo
- **Qué cambió:** el botón del sitio web del menú lateral abre `https://melodika.app` en vez de `https://melodika.netlify.app`.
- **Archivo:** `components/menu/SideMenu.js` (`URL_SITIO_WEB`).
- **Probar:** abrir el menú lateral, tocar el sitio web y ver que cargue melodika.app.

## 2026-12-15 20:45 · Tests en su propia carpeta y utils de cuenta juntos (sin cambios visibles)
- **Tests:** los 30 tests y el fixture de canciones pasaron de estar al lado de cada archivo de `src/utils/` a `tests/utils/`, con las mismas subcarpetas (`tests/utils/musica/ritmo.test.js` prueba `src/utils/musica/ritmo.js`). `npm test` ahora corre `node --test "tests/**/*.test.js"`: los tests nuevos se ejecutan solos, ya no hay que anotarlos en `package.json`.
- **Utils:** `src/utils/` tenía 12 archivos sueltos. `email.js`, `password.js`, `paises.js` y `perfil.js` pasaron a `src/utils/cuenta/` (mismo nombre de tema que `screens/` y `services/`). Quedan sueltos 7 generales: `azar`, `texto`, `campoActivo`, `errorUtils`, `precarga`, `canciones` y `logros`.
- **Imports actualizados:** `PaisField`, `MensajeForm`, `LoginScreen`, `RegisterScreen`, `RecuperarPasswordScreen`, `AjustesCuentaScreen` y `EditUserScreen`.
- **Reglas:** CLAUDE.md §5 (fila nueva `tests/`, regla de que los tests van ahí y de revisar la carpeta antes de crear un archivo) y §7; skills `mover-archivos` y `pantalla-con-datos`.
- **Verificado:** `npm test` 361/361 y `npx expo export` compila.

## 2026-12-15 13:48 · Editar perfil manda solo lo que cambió (y ya se puede borrar foto y país)
- **Antes:** "Guardar" mandaba el formulario entero. Si el nombre se había guardado antes del filtro de palabras ofensivas, el backend lo rechazaba y no dejaba guardar **ningún** cambio (foto, país, zurdo, privacidad). Además, borrar la foto o el país no hacía nada: la app mandaba `null` y el backend lo ignora.
- **Ahora:** se manda solo lo que cambió. Lo que se vacía va en `quitar: [...]`, que es lo que el backend usa para borrar. La foto vuelve a tener "Quitar". "Guardar" queda apagado si no hay cambios, como en editar grupo y ranking. La privacidad se manda solo si la tocaste y es distinta de la guardada.
- **Archivos:** `utils/cuenta/perfil.js` (nuevo, `cambiosDelPerfil`, con 11 tests en `tests/utils/cuenta/perfil.test.js`), `screens/perfil/EditUserScreen.js` y `services/cuenta/perfilesService.js` (`aBodyBackend` ya no completa foto y fecha con `null` al editar; al crear sigue igual).
- **Género vacío:** `data/generos.js` suma la opción "Sin especificar" (valor vacío). Al editar, borra el género guardado (va en `quitar`); al crear un perfil se ve elegida de entrada y no se manda nada, igual que antes.
- **Backend:** no hace falta que cambie para esto. Por separado, va a revisar el nombre ofensivo solo si cambió (para quien tenga la app vieja) y a atar los enlaces de "eliminar cuenta" a un pedido vigente.
- **Probar en el celular:** cambiar solo la foto, solo el país, solo zurdo; quitar la foto y vaciar el país y volver a entrar; abrir y no tocar nada (botón apagado); cambiar la privacidad.

## 2026-12-15 13:20 · Reglas para Claude: explicar todo y plugins (sin cambios en la app)
- **CLAUDE.md §1:** nueva regla "Qué explicar y qué no": programación y entorno se dan por sabidos; se explica lo propio de Claude Code (skills, plugins, subagentes, hooks, MCP) y lo nuevo del proyecto.
- **CLAUDE.md §12:** nueva regla "Skills nuevas: buscar, escanear y después instalar": cuando una tarea se puede volver skill, primero se busca una hecha con `find-skills`, se lee, Claude me pide que la escanee en Snyk Agent Scan y, si no tiene hallazgos críticos ni altos, se instala y se avisa. Si no hay ninguna buena, se propone crear una propia.
- **CLAUDE.md §12:** las skills de plugins (claude-mem, expo) siguen este CLAUDE.md; `do`, `build`, `release` y `babysit` de claude-mem se usan solo si se piden.
- **Backend:** las mismas dos reglas en su CLAUDE.md.

## 2026-12-15 13:03 · Skills para Claude (sin cambios en la app)
- **Qué es:** dos recetas paso a paso que Claude abre solo cuando hace esa tarea, para no saltearse pasos.
- **Archivos nuevos:** `.claude/skills/pantalla-con-datos/SKILL.md` (endpoint en `api.js` → service → hook → pantalla con cargando/error/vacío → invalidar caché) y `.claude/skills/mover-archivos/SKILL.md` (git mv, imports, cabecera, tests en `package.json`, `npm test` y `npx expo export`).
- **Subagentes:** la receta de §11 (cuándo y cómo repartir una tarea larga) pasó a `.claude/skills/dividir-en-subagentes/SKILL.md`. En el CLAUDE.md queda una sola línea que la nombra.
- **CLAUDE.md:** en §12 se listan las skills y se pide mantenerlas al día cuando cambie una regla.
- **Backend:** se agregaron las skills `endpoint-nuevo` y `dividir-en-subagentes` en su `.claude/skills/`, y su §12 también quedó en una línea.

## 2026-12-09 14:52 · Backend apagado: "problema de nuestro lado" en vez de "revisá tu conexión"
- **Antes:** con internet andando pero el backend apagado, la app decía "No pudimos conectarnos. Revisá tu conexión a internet…", como si la culpa fuera del alumno.
- **Ahora:** si el servidor no responde y el celular tiene internet (según NetInfo), dice "Tuvimos un problema de nuestro lado. Probá de nuevo en un rato.". Sin internet sigue diciendo "No pudimos conectarnos…". El chat de grupo también lo distingue: "No pudimos actualizar el chat" o "Sin conexión".
- **Archivos:** `utils/errorUtils.js` (nuevo `registrarDetectorInternet`, con 2 tests más) y `api/queryClient.js` (registra `onlineManager.isOnline()`).
- **Backend:** ya pasó a voseo "No tenés permisos…" y "Ya tenés un perfil…". Se va a ver cuando se publique en Render.

## 2026-12-09 · Arreglos que aparecieron al revisar los mensajes de error
- **Validar el email:** está en un solo lugar, `utils/email.js` (con test). Antes la misma regla estaba copiada en `MensajeForm`, `LoginScreen`, `RegisterScreen` y `RecuperarPasswordScreen`.
- **Chat de grupo:**
  - El aviso de arriba solo dice "Sin conexión: reintentando..." si de verdad no hay conexión. Si falla el servidor, dice "No pudimos actualizar el chat: reintentando...". Archivos: `utils/social/mensajesChat.js` (con test) y `hooks/social/useMensajesGrupo.js`.
  - La caja de escribir usa `CampoTexto`, así que en iPhone se ve la franja del teclado con lo escrito y "Listo". Se sacó el "Listo" propio que tenía, para que no haya dos.
  - Se dividió en partes: el ranking pasó al hook nuevo `hooks/social/useRankingDeGrupo.js` y la caja de escribir al componente nuevo `components/grupos/RedactorMensaje.js`. `GrupoChatScreen` bajó de 371 a 313 líneas.
- **Canción:** los datos de la ficha, las opciones de capo y el diagrama del acorde pasaron a `components/canciones/` (`DatoCancion`, `OpcionesCancion`, `DiagramaAcorde`). `CancionScreen` bajó de 350 a 264 líneas.
- **Backend:** se le pidió a su chat pasar a voseo "No tienes permisos…" y "Ya tienes un perfil…".
- [ ] **Falta probar en iPhone:** escribir en el chat (franja del teclado y "Listo") y abrir el diagrama de un acorde en una canción.

## 2026-12-09 · Mensajes de error, vacío y sin conexión (tarjeta de Trello)
- **Errores claros:** ya no aparecen errores técnicos como "Error del servidor (404)" o textos en inglés. Sin conexión o con el servidor caído, la app muestra un texto propio; en los errores de negocio muestra el del backend si es apto. Archivos: `utils/errorUtils.js` (nuevo, con test), `api/pedir.js` y los services de cuenta y lecciones.
- **Reintentar:** cada pantalla con datos muestra el error con "Reintentar" y un texto cuando está vacía. Los vacíos que mentían se corrigieron: CrearGrupo, el ranking del chat, favoritas, Elegir perfil y Progreso.
- **Curso inventado:** se eliminó. Antes aparecía sin conexión y daba XP falsa; ahora se ve un error con "Reintentar".
- **Sin conexión:** se agregó `@react-native-community/netinfo` (con `npx expo install`). Aparece un cartel arriba y, al volver la conexión, las pantallas se recargan solas. Los 4xx ya no se reintentan, así que con el servidor caído la espera baja de ~21 s a ~11 s.
- **Avisos propios:** una ventana de alerta y un cartelito temporal reemplazan a `Alert.alert`, que en web no se veía. Ahora también se avisa cuando una acción sale bien: aceptar una solicitud, salir de un grupo, etc.
- **Expulsión de un grupo y lección repetida:** se detectan con los códigos del backend (`NO_SOS_MIEMBRO`, `LECCION_YA_COMPLETADA`), no por el texto.
- **Archivos nuevos:** `components/avisos/` (EstadoError, EstadoVacio, AlertaModal, Toast, BannerSinConexion), `context/AvisosContext.js`, `hooks/useAvisos.js`, `hooks/useConexion.js`, `utils/errorUtils.test.js`.
- **Archivos cambiados:** `App.js`, `queryClient.js`, `useConsultas.js`, `AuthContext.js`, `mensajesChat.js` y su test, `package.json`, `CLAUDE.md`, las pantallas de `screens/aprender`, `perfil`, `social` y `cuenta`, `components/grupos`, `moderacion`, `leccion/pasos/CancionStep.js`, `form/MensajeForm.js`, `form/campos/AvatarPicker.js` y `useAlternarFavorita.js`.
- [ ] **Falta probar en el celular:** modo avión, backend apagado, una cuenta nueva sin datos y la versión web.
- [ ] **Hay que recompilar la app** (`npm run android` / EAS): NetInfo trae código nativo, así que no anda en la app instalada vieja.

## 2026-12-07 · Pruebas en iPhone
- Salieron bien: franja del teclado, los dos "Volver", "Agregar amigos", denunciar y bloquear, herencia de admin, mensajes de un perfil eliminado y eliminar una cuenta.
- [ ] No se probó: iniciar sesión con Google, ni práctica, ritmo, afinador y canciones con la guitarra.

## 2026-12-07 · Franja del teclado: blanca, sin pisar la isla y en los buscadores
- Ahora es blanca y deja libres los costados donde está la isla o el notch.
- Aparece también en "Elegí integrantes", mis grupos, canciones y país.
- Archivos: `BarraTeclado.js`, `CampoTexto.js`, `SelectorAmigos.js`, `GruposScreen.js`, `CancionesScreen.js`, `PaisField.js`, `CLAUDE.md`.
- [x] Probado en iPhone el 2026-12-07.

## 2026-12-07 · Arreglo: error al abrir la app en iPhone
- Salía `No safe area value available`: la franja del teclado pedía los márgenes también en la pantalla de carga, que está fuera de la navegación. Archivo: `components/form/BarraTeclado.js`.

## 2026-12-07 · Denunciar y bloquear
- Se abre desde un perfil, desde un mensaje de otra persona (⋯ o mantener apretado) y desde la lista de miembros (⋯).
- Al bloquear, sus mensajes salen del chat. En "Ajustes de cuenta" está la lista de bloqueados para desbloquear.
- Si alguien te bloqueó, su perfil dice "Este perfil no está disponible".
- **Necesita el backend con las rutas nuevas y la migración 018** (todavía no está en su `main`).
- Archivos nuevos: `components/moderacion/`, `services/social/moderacionService.js`, `utils/social/moderacion.js` y su test. Cambiados: `api.js`, `useServicios.js`, `useMensajesGrupo.js`, `MensajeChat.js`, `PanelGrupo.js`, `GrupoChatScreen.js`, `PerfilPublicoScreen.js`, `AjustesCuentaScreen.js`, `package.json`, `CLAUDE.md`.
- [x] Probado en iPhone el 2026-12-07.
- [ ] Pendiente para publicar: texto de términos de uso y política de privacidad (hoy hay una casilla sin texto).
- [x] Filtro de contenido ofensivo (ya está en el backend).

## 2026-12-07 · Rama de prueba `pruebas-2026-12-07`
- Junta los cambios de abajo para probarlos. **Antes de unirla a `main`, devolver `SERVER_URL` en `src/config/api.js`**: tiene la IP local de Fede.

## 2026-12-07 · Botón "Agregar amigos" en el chat de grupo
- En la pestaña "Miembros" hay un botón que abre directo la lista de amigos, para admins o quien tenga permiso de agregar. Antes había que entrar por "Administrar grupo".
- Con 50 integrantes se ve apagado y dice "Grupo completo (50)". El backend va a responder 409 si no entran todos; la app ya muestra ese mensaje.
- Archivos: `PanelGrupo.js`, `AdministrarGrupoModal.js`, `GrupoChatScreen.js`, `utils/social/grupos.js` y su test.
- [x] Probado en iPhone el 2026-12-07.

## 2026-12-07 · Teclado del iPhone: ver lo que se escribe y cerrarlo
- En los formularios aparece arriba del teclado una franja con lo escrito (las contraseñas como puntos) y el botón "Listo". Incluye crear y editar grupo, feedback, errores, contacto, acceso, registro, perfil y ranking.
- En el chat de grupo hay un botón "Listo" junto a "Enviar" mientras el teclado está abierto.
- Los buscadores no cambian. Android y web tampoco.
- No se usa `InputAccessoryView` porque React Native 0.88 lo marca para eliminar.
- Archivos nuevos: `components/form/BarraTeclado.js`, `components/form/CampoTexto.js`, `utils/campoActivo.js` y su test. Cambiados: `Background.js`, `FormScroll.js`, `InputField.js`, `MensajeForm.js`, `CrearGrupo.js`, `SelectorAmigos.js`, `DatosGrupo.js`, `AdministrarGrupoModal.js`, `EditarRankingModal.js`, `GruposScreen.js`, `GrupoChatScreen.js`, `package.json` y `CLAUDE.md`.
- [x] Probado en iPhone el 2026-12-07.

## 2026-12-07 · Arreglada la navegación para volver
- El ranking del grupo tiene botón "Volver" (`src/screens/social/RankingGrupoScreen.js`).
- Al guardar la Configuración, si no hay pantalla anterior se va a Cursos (`src/screens/perfil/EditUserScreen.js`).
- [x] Los dos arreglos, probados en iPhone el 2026-12-07.
- [x] El ancho del encabezado del ranking en pantallas angostas: fallaba, corregido el 2026-12-16 (probado en el navegador).
- [ ] Sin comprobar: si en Android el botón "Atrás" cierra la app desde las pantallas del menú.

## 2026-12-07 00:31 · PENDIENTE: probar antes de lanzar
No se pudo probar todavía. Los tests y la compilación pasan, pero no reemplazan estas pruebas.

**Con dos celulares y dos cuentas de prueba (A y B), en el mismo grupo**
- [x] A y B se mandan mensajes: llegan solos, sin repetirse, y "Ver mensajes anteriores" trae los viejos.
- [x] B escribe el último mensaje, A deja el chat abierto y B elimina su perfil: en A no aparece "Sin conexión" y puede seguir enviando.
- [x] A sale del chat y vuelve: donde escribió B dice "Usuario eliminado / Mensaje eliminado".
- [x] Si el de B era el último mensaje, la lista de grupos dice "Usuario eliminado: Mensaje eliminado".
- [x] Repetir eliminando la cuenta de B.

**Con una guitarra**
- [ ] Práctica, ritmo, afinador y tocar una canción reconocen bien notas, acordes y golpes.

Las cuentas y perfiles que se eliminan no se recuperan: usar solo cuentas de prueba.

## 2026-12-06 · Borrar el último perfil ya no deja la pantalla sin salida
- Si se borra el único perfil desde "Administrar perfiles", la pantalla sale del modo edición y vuelve a mostrar el botón para agregar uno. Antes solo quedaba "Cerrar sesión".
- Archivo: `src/screens/perfil/SelectUserScreen.js`.

## 2026-12-06 · Mensajes de quien elimina su cuenta o perfil
- En el chat de grupo se muestra "Usuario eliminado · Mensaje eliminado" en lugar del mensaje, y lo mismo en la lista de grupos. **Necesita que el backend conserve el mensaje y mande `eliminado: true`.**
- Los avisos de eliminar cuenta y perfil explican qué se borra y que no se puede deshacer.
- Al volver al chat se reemplaza la lista por lo último del servidor (los mensajes anteriores se vuelven a pedir).
- La lógica de mensajes salió de la pantalla a `hooks/social/useMensajesGrupo.js`; `useGrupoAlDia` y `useInvitacionLink` se mudaron a `hooks/social/`.
- Archivos: `MensajeChat.js`, `GrupoChatScreen.js`, `GruposScreen.js`, `AjustesCuentaScreen.js`, `EditUserScreen.js`, `utils/social/mensajesChat.js` y su test.

## 2026-12-06 · Archivos ordenados en subcarpetas (sin cambios visibles)
- 132 archivos se movieron a subcarpetas por tema. La app hace lo mismo que antes.
- `components/`: ya no hay archivos sueltos (`ui/`, `form/campos/`, `menu/`, `microfono/`, `perfil/`, `leccion/pasos|practica|mastil/`, `grupos/administrar/`).
- `screens/`: `aprender/`, `ayuda/`, `cuenta/`, `perfil/`, `social/`. `services/`: `aprender/`, `cuenta/`, `social/`.
- `utils/`: `musica/`, `leccion/`, `social/`. `hooks/`: `microfono/`, `ui/`.
- Se actualizaron los `import`, las cabeceras `// Archivo:`, las rutas de tests en `package.json` y `CLAUDE.md`, que ahora tiene la regla para subdividir carpetas.
- Si tenés trabajo en otra rama sobre la estructura vieja, unilo con cuidado: los archivos cambiaron de lugar.

## 2026-12-02 · Cerrar sesión también en el servidor
- Al tocar "Cerrar sesión", la app llama a `POST /cuentas/logout` con el token de acceso y el `refreshToken`.
- No bloquea el cierre local: timeout de 5 s, y si falla (sin red, o la ruta todavía no existe en producción) se ignora y la sesión se cierra igual en el celular.
- Archivos: `src/config/api.js` (ruta en `ENDPOINTS`) y `src/context/AuthContext.js`.

## 2026-12-02 16:30 · Código más ordenado (sin cambios visibles)
- Las pantallas ya no llaman a los services directo: pasan por hooks (`useServicios`).
- Las direcciones de grupos y rankings que estaban sueltas en los services ahora están en `ENDPOINTS`.
- Chat de grupos dividido en piezas: `MensajeChat`, `PanelGrupo` y utilidades con tests (`mensajesChat`).
- El texto y el estado del cierre de una lección salieron de `LeccionScreen` a `cierreLeccion`, con tests.

## 2026-12-02 15:50 · Márgenes y formularios
- Logros, Rankings, Preguntas frecuentes, Uso del micrófono y Elegir perfil respetan el recorte de cámara de ambos lados en horizontal (nuevo hook `useMargenesSeguros`).
- La búsqueda de grupos descarta respuestas viejas si se escribe rápido.
- Registro: la contraseña se usa tal cual se escribió, igual que en el inicio de sesión.
- "Eliminar perfil": un doble toque ya no abre dos avisos ni borra dos veces.

## 2026-12-02 15:27 · Navegación sin pantallas repetidas
- Menú lateral, Logros, Registro y Edición de perfil vuelven con `popTo` en lugar de `navigate`: el botón "Atrás" ya no pasa por copias de la misma pantalla.

## 2026-12-02 15:27 · Errores visibles y con "Reintentar"
- Al terminar una lección, si falla el guardado aparece un cartel con "Reintentar" y no se pierde el progreso.
- Logros muestra un error con "Reintentar" en lugar de quedar vacío.
- Racha: si falla, la app lo sabe y avisa en vez de mostrar un resultado falso.
- Favoritas: cada canción se guarda por separado y vuelve atrás sola si falla.
- Resumen de cursos: ya no muestra 0 % falso cuando falla un curso.
- La caché guardada en el celular tiene versión (`buster`) y ya no guarda perfiles con foto.

## 2026-12-02 15:27 · Chat de grupos
- Los mensajes ya no se pierden ni se duplican cuando dos personas escriben a la vez: el cursor solo avanza con lo que trae el servidor.
- Si falla la consulta del ranking, se avisa en lugar de mostrar un botón "Aceptar" falso.

## 2026-12-02 15:27 · Sesión y perfil
- Al cambiar de perfil con red lenta, una respuesta vieja ya no pisa al perfil nuevo.
- Al iniciar sesión se limpia la caché de la cuenta anterior; si no se puede guardar la sesión, se muestra el error.
- El refresh token ya no cae a almacenamiento sin cifrar si falla el guardado seguro: se pide iniciar sesión de nuevo.

## 2026-12-02 15:27 · Canciones más robustas
- Un acorde sin forma, un rasgueo de largo no soportado o una canción de un solo acorde ya no rompen la pantalla: se saltea lo que no se puede mostrar.
- 5 tests nuevos.

## 2026-12-02 15:27 · Publicación y paquetes
- iOS con identificador `app.melodika` (igual que Android), sin cuestionario de cifrado y sin permiso de cámara.
- `eas.json` con perfiles de desarrollo, prueba y producción.
- Paquetes de Expo alineados al SDK 58.

## Nota de configuración local
- `src/config/api.js` tiene la IP local de cada desarrollador en `SERVER_URL`. No subir ese cambio.
