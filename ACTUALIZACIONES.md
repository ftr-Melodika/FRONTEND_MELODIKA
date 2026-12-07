# Actualizaciones del frontend

Solo cambios de la app (este repo). Lo más nuevo va arriba. Cada entrada lleva fecha y hora. Los cambios del backend están en el `ACTUALIZACIONES.md` de BACKEND_MELODIKA.

## 2026-12-07 · Franja del teclado: blanca, sin pisar la isla y en los buscadores
- Ahora es blanca y deja libres los costados donde está la isla o el notch.
- Aparece también en "Elegí integrantes", mis grupos, canciones y país.
- Archivos: `BarraTeclado.js`, `CampoTexto.js`, `SelectorAmigos.js`, `GruposScreen.js`, `CancionesScreen.js`, `PaisField.js`, `CLAUDE.md`.
- [ ] Sin probar en iPhone.

## 2026-12-07 · Arreglo: error al abrir la app en iPhone
- Salía `No safe area value available`: la franja del teclado pedía los márgenes también en la pantalla de carga, que está fuera de la navegación. Archivo: `components/form/BarraTeclado.js`.

## 2026-12-07 · Denunciar y bloquear
- Se abre desde un perfil, desde un mensaje de otra persona (⋯ o mantener apretado) y desde la lista de miembros (⋯).
- Al bloquear, sus mensajes salen del chat. En "Ajustes de cuenta" está la lista de bloqueados para desbloquear.
- Si alguien te bloqueó, su perfil dice "Este perfil no está disponible".
- **Necesita el backend con las rutas nuevas y la migración 018** (todavía no está en su `main`).
- Archivos nuevos: `components/moderacion/`, `services/social/moderacionService.js`, `utils/social/moderacion.js` y su test. Cambiados: `api.js`, `useServicios.js`, `useMensajesGrupo.js`, `MensajeChat.js`, `PanelGrupo.js`, `GrupoChatScreen.js`, `PerfilPublicoScreen.js`, `AjustesCuentaScreen.js`, `package.json`, `CLAUDE.md`.
- [ ] Sin probar en pantalla.
- [ ] Pendiente para publicar: texto de términos de uso y política de privacidad (hoy hay una casilla sin texto) y filtro de contenido ofensivo.

## 2026-12-07 · Rama de prueba `pruebas-2026-12-07`
- Junta los cambios de abajo para probarlos. **Antes de unirla a `main`, devolver `SERVER_URL` en `src/config/api.js`**: tiene la IP local de Fede.

## 2026-12-07 · Botón "Agregar amigos" en el chat de grupo
- En la pestaña "Miembros" hay un botón que abre directo la lista de amigos, para admins o quien tenga permiso de agregar. Antes había que entrar por "Administrar grupo".
- Con 50 integrantes se ve apagado y dice "Grupo completo (50)". El backend va a responder 409 si no entran todos; la app ya muestra ese mensaje.
- Archivos: `PanelGrupo.js`, `AdministrarGrupoModal.js`, `GrupoChatScreen.js`, `utils/social/grupos.js` y su test.
- [ ] Sin probar en pantalla.

## 2026-12-07 · Teclado del iPhone: ver lo que se escribe y cerrarlo
- En los formularios aparece arriba del teclado una franja con lo escrito (las contraseñas como puntos) y el botón "Listo". Incluye crear y editar grupo, feedback, errores, contacto, acceso, registro, perfil y ranking.
- En el chat de grupo hay un botón "Listo" junto a "Enviar" mientras el teclado está abierto.
- Los buscadores no cambian. Android y web tampoco.
- No se usa `InputAccessoryView` porque React Native 0.88 lo marca para eliminar.
- Archivos nuevos: `components/form/BarraTeclado.js`, `components/form/CampoTexto.js`, `utils/campoActivo.js` y su test. Cambiados: `Background.js`, `FormScroll.js`, `InputField.js`, `MensajeForm.js`, `CrearGrupo.js`, `SelectorAmigos.js`, `DatosGrupo.js`, `AdministrarGrupoModal.js`, `EditarRankingModal.js`, `GruposScreen.js`, `GrupoChatScreen.js`, `package.json` y `CLAUDE.md`.
- [ ] Sin probar en iPhone.

## 2026-12-07 · Arreglada la navegación para volver
- El ranking del grupo tiene botón "Volver" (`src/screens/social/RankingGrupoScreen.js`).
- Al guardar la Configuración, si no hay pantalla anterior se va a Cursos (`src/screens/perfil/EditUserScreen.js`).
- [ ] Sin probar en pantalla: los dos arreglos, y el ancho del encabezado del ranking en iPhone y pantallas angostas.
- [ ] Sin comprobar: si en Android el botón "Atrás" cierra la app desde las pantallas del menú.

## 2026-12-07 00:31 · PENDIENTE: probar antes de lanzar
No se pudo probar todavía. Los tests y la compilación pasan, pero no reemplazan estas pruebas.

**Con dos celulares y dos cuentas de prueba (A y B), en el mismo grupo**
- [ ] A y B se mandan mensajes: llegan solos, sin repetirse, y "Ver mensajes anteriores" trae los viejos.
- [ ] B escribe el último mensaje, A deja el chat abierto y B elimina su perfil: en A no aparece "Sin conexión" y puede seguir enviando.
- [ ] A sale del chat y vuelve: donde escribió B dice "Usuario eliminado / Mensaje eliminado".
- [ ] Si el de B era el último mensaje, la lista de grupos dice "Usuario eliminado: Mensaje eliminado".
- [ ] Repetir eliminando la cuenta de B.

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
