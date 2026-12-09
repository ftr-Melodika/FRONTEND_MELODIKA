# Actualizaciones del frontend

Solo cambios de la app (este repo). Lo más nuevo va arriba. Cada entrada lleva fecha y hora. Los cambios del backend están en el `ACTUALIZACIONES.md` de BACKEND_MELODIKA.

## 2026-12-09 · "(opcional)" en los campos no obligatorios del perfil

- En el formulario de perfil (crear y editar) ahora dice "(opcional)" en Género. País y foto ya lo decían. Modo zurdo no lleva la etiqueta (es uno u otro). Nombre, usuario y fecha de nacimiento siguen siendo obligatorios.
- El campo "Nombre completo" ahora dice "Nombre".
- Arriba del formulario hay un aviso: "Cuantos más datos completes, mejor va a ser tu experiencia en Melodika."

Archivos: `src/components/perfil/FormularioPerfil.js`, `src/components/form/campos/ModoZurdoField.js`.

## 2026-12-09 · "Términos y condiciones" es un link a la web

- En "Crear cuenta", las palabras "términos y condiciones" ahora son un link (lila y subrayado) que abre https://melodika.app/terminos en el navegador. Tocar el resto de la frase sigue marcando la casilla.

- El botón de la web del menú lateral ahora abre https://melodika.app (antes melodika.netlify.app).

Archivos: `src/screens/cuenta/RegisterScreen.js`, `src/config/api.js` (`URL_TERMINOS`), `src/components/menu/SideMenu.js`.

## 2026-12-09 · Registro sin apellido ni teléfono

- "Crear cuenta" ya no pide apellido ni teléfono (el backend dejó de exigirlos y de guardarlos). Quedan nombre, fecha de nacimiento (sigue obligatoria, con el control de 13 años), correo y contraseña.

Archivos: `src/screens/cuenta/RegisterScreen.js`, `src/services/cuenta/authService.js`.

## 2026-12-09 · Mástil invertido: la cuerda fina arriba y la gruesa abajo

- En todos los mástiles (acordes, notas sueltas, quiz, riffs, canciones y la guitarra dibujada) ahora la 1ra cuerda (la más fina) queda arriba y la 6ta (la más gruesa) abajo.
- Los puntos, las cejillas, las ✕ y los marcadores de nácar siguen coincidiendo con su cuerda; el modo zurdo no cambia.

Archivos: `src/components/leccion/mastil/GuitarNeck.js`, `src/components/leccion/mastil/GuitarraIlustrada.js`, `src/utils/musica/medidasRiff.js` (+ test), `src/components/leccion/mastil/RiffMastil.js` (rectángulo de los acordes), `src/hooks/useZurdo.js` (comentario).

## 2026-12-09 · Registro de edad: perfiles solo para 13 años o más

- Al crear un perfil con una fecha de nacimiento de menos de 13 años aparece: "Melodika es para personas de 13 años o más. No podés usar esta fecha de nacimiento." y no se crea.
- Al editar, lo mismo si se cambia la fecha a una de menos de 13. Si la fecha no se toca, ya no se manda al backend: los perfiles que ya existían pueden seguir guardando otros cambios.
- El selector de fecha arranca en el día de hoy en vez de 01/01/2008 (pedido de edad "neutral": no sugiere una edad de adulto ni anuncia la edad mínima antes).
- **"Crear cuenta" ahora pide la fecha de nacimiento** (mismo selector que los perfiles, debajo del apellido). Con menos de 13 años no se crea la cuenta. El backend la controla y no la guarda.
- El backend aplica la misma regla (ver su `ACTUALIZACIONES.md`), así que no se puede saltear desde afuera de la app.

Archivos: `src/screens/cuenta/RegisterScreen.js`, `src/services/cuenta/authService.js`, `src/utils/formularioPerfil.js` (+ test), `src/screens/perfil/CreateUserScreen.js`, `src/screens/perfil/EditUserScreen.js`, `src/components/form/campos/DatePickerField.js`, `CLAUDE.md`.

## 2026-12-08 18:10 · Optimización completa de la app y unión con `main`

Sale de un análisis del código (errores, cosas sin uso, consumo y repeticiones). Los tests y la compilación para Android y iPhone pasan, pero **nada se probó todavía en un celular**.

### Errores corregidos
**Navegación y arranque**
- Desde el menú lateral, "atrás" y "guardar" llevan a Inicio. El "atrás" de Android de Inicio ya no actúa cuando hay otra pantalla encima.
- Crear un perfil reinicia el historial y la lista de perfiles se actualiza.
- Un curso o los perfiles que no cargan muestran el error con "Reintentar" (antes cargaban para siempre o mostraban un curso de relleno).
- Un link de invitación primero pregunta qué perfil está usando el celular.

**Micrófono y lecciones**
- El permiso se pide la primera vez que se llega a Inicio. Si no se acepta, se pide de nuevo antes de algo que escucha, nunca durante un quiz.
- No se mide el ruido en los menús. La medición vence (5 minutos, o más de 1 minuto en segundo plano) y se renueva antes del ejercicio, pidiendo unos 2 segundos de silencio.
- Si otra pantalla tapa a la que escucha, el micrófono se apaga y vuelve al regresar.
- Riff y ritmo quedan en pausa si entra una llamada o se cambia de app. El riff sigue donde estaba; el ritmo vuelve a empezar desde la cuenta.
- Si falla el guardado de una lección, queda un botón "Terminar" para reintentar. Pausar durante "volvamos" ya no reinicia el riff.
- Sin permiso, riff y ritmo ofrecen "Dar permiso". La lección de muestra ya no promete XP.

**Chat, grupos y social**
- Ya no quedan huecos de mensajes ni se toma como expulsión un error de permisos.
- No se borra lo que se escribe mientras se envía. "Salir del grupo" se puede cancelar.
- Quien no puede escribir en un grupo no ve "Invitar a ranking". "Soy yo" en el ranking se reconoce solo por identificador.
- Las pantallas que no cargan ofrecen "Reintentar" en vez de mostrar ceros o listas vacías.

**Perfil y sesión**
- Al editar el perfil solo se manda la foto, el género o el país si se cambiaron, y se pueden quitar ("Quitar", "Sin género", "Sin país").
- Una caída momentánea del servicio de cuentas ya no cierra la sesión.

### Menos consumo
- La campanita pide solo la cantidad de solicitudes.
- Las consultas periódicas se frenan en segundo plano y no se encima una con otra.
- Enviar un mensaje ya no vuelve a bajar todos los grupos con sus fotos. El chat y el afinador redibujan menos.
- Saltear varias lecciones recarga los datos menos veces.

### Orden y limpieza
- Se borró el código sin uso, el prototipo viejo (`prototipos/`), el paquete `react-native-url-polyfill` y el medidor de ruido de los menús.
- Lo repetido pasó a piezas compartidas: `EstadoError`, `EstadoLista`, `BotonConfirmar`, `Pestanas`, `ModalTarjeta`, `TarjetaVidrio`, `FormularioPerfil`, `FilaInterruptor`, `PasoLayout`, `BotonesPaso`, `useAccion` y `theme/colores.js`.
- Se eliminó una dependencia circular del permiso de micrófono (`context/permisoMicrofonoBase.js`).
- Tests nuevos para la lógica que se separó (todos en `npm test`).

### Cómo se unió con los cambios que ya estaban en `main`
- Los archivos nuevos se ubicaron con la regla de subcarpetas.
- Chat: al volver se **reemplaza** la lista por lo último del servidor (criterio de `main`); `useMensajesGrupo` se fusionó en `useChatGrupo`.
- Expulsión: queda la detección por código de error con el texto como respaldo (`utils/codigosError.js`).
- Denunciar y bloquear, mensajes eliminados, "Agregar amigos" y la franja del teclado se conservaron sobre las pantallas reorganizadas. Las ventanas compartidas (`ModalTarjeta`) ya incluyen la franja.
- Copia de nuestro trabajo antes de unir: rama local `respaldo-antes-de-unir`.

### Depende del backend
- Códigos de error (`LECCION_YA_COMPLETADA`, `NO_SOS_MIEMBRO`), respuesta 503 cuando falla el servicio de cuentas, `quitar` al editar el perfil y `GET /perfiles/:id/solicitudes/conteo`: **hay que desplegar el backend**.
- Con el servidor anterior nada se rompe, salvo que quitar foto, género o país no tiene efecto aunque la app diga que se guardó.

### Revisión antes de subir
- Dos revisiones de solo lectura (chat, cuenta y social; lecciones y micrófono) no encontraron nada que haga caer la app ni deje un ejercicio trabado.
- Se corrigieron dos fallas menores: la canción de una clase podía cambiar a mitad del ejercicio y, en iPhone, podían cruzarse dos ventanas al volver de Ajustes.
- No se leyó línea por línea el dibujo del mástil, Inicio, canciones ni afinador: ahí valen los tests y la compilación.

### Qué falta
- Paginar los listados (solo el chat lo tiene; necesita backend).
- Quitar los respaldos para servidor viejo, cuando se confirme la versión desplegada.
- Configuración: `userInterfaceStyle` sin `expo-system-ui`, y `eas.json` con `development` igual a `preview`.
- La web no se atendió (decisión: no es prioridad); ahí siguen sin verse los avisos y no se puede elegir la fecha de nacimiento.
- Carpetas con más de 8 módulos, para subdividir si se quiere: `components/ui`, `components/form/campos`, `components/leccion/pasos`, `hooks/microfono` y `utils/musica`.

### Probar antes de lanzar
- [ ] Con guitarra: riff y ritmo cambiando de app en el medio; una canción esperando 6 minutos para que vuelva a medir; el afinador.
- [ ] Instalación limpia: el permiso aparece en Inicio (no en el inicio de sesión) y, si se omite, de nuevo al entrar a una práctica. Con un perfil nuevo, nunca dos ventanas juntas (sobre todo en iPhone).
- [ ] Menú > Configuración > Guardar vuelve a Inicio. "Atrás" de Android desde las pantallas del menú.
- [ ] Crear y editar perfil; cambiar solo el nombre y ver que la foto sigue.
- [ ] Chat con dos cuentas: salir, mandar más de 50 mensajes y volver; bloquear y desbloquear; sacar a alguien con el chat abierto.
- [ ] Link de invitación con la app cerrada y abierta.
- [ ] Modo avión en Inicio, rankings, solicitudes y perfil público.
- [ ] iPhone: franja del teclado en las ventanas de grupo, ranking y denuncia.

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
- **Necesita el backend con las rutas nuevas y la migración 018** (ya están en su `main`).
- Archivos nuevos: `components/moderacion/`, `services/social/moderacionService.js`, `utils/social/moderacion.js` y su test. Cambiados: `api.js`, `useServicios.js`, `useMensajesGrupo.js`, `MensajeChat.js`, `PanelGrupo.js`, `GrupoChatScreen.js`, `PerfilPublicoScreen.js`, `AjustesCuentaScreen.js`, `package.json`, `CLAUDE.md`.
- [ ] Sin probar en pantalla.
- [ ] Pendiente para publicar: texto de términos de uso y política de privacidad (hoy hay una casilla sin texto) y filtro de contenido ofensivo.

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
