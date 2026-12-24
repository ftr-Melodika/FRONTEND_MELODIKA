# Análisis de FRONTEND_MELODIKA

Fecha: 2026-12-04. Estado del código analizado: rama `main`, commit `ff5255b`.

Es un análisis: no se cambió código. Las líneas citadas corresponden a ese commit.

## Alcance y método

- Se revisó el código por áreas: audio y lecciones, pantallas y navegación, componentes, datos del servidor, y un barrido general de código sin uso y repeticiones.
- `npm test`: 326 de 326 pasan. Los tests cubren `src/utils/`, no los hooks ni los componentes.
- **Nada se probó en un celular ni en el navegador.** Todo sale de leer el código.
- **Confirmado** = visto en el código (propio o de la librería). **Sospecha** = falta probarlo o depende de algo externo.
- Las dudas sobre el servidor se cruzaron con el código de BACKEND_MELODIKA (no con el servidor desplegado).

## En palabras simples

La app tiene una base ordenada: la sesión y las direcciones del servidor están bien manejadas. Los problemas más serios:

1. En la versión web no aparecen los avisos ni las confirmaciones, y no se puede elegir la fecha de nacimiento.
2. La navegación a veces deja a la persona sin a dónde volver.
3. El riff se puede desfasar si la app pasa a segundo plano mientras se toca.
4. La medición de ruido nunca vence.
5. Un curso puede quedar cargando para siempre sin internet.
6. Una falla momentánea del servicio de cuentas puede cerrar la sesión.

---

## 1. Errores

### Prioridad alta

| N.º | Dónde | Qué pasa | Propuesta | Estado |
|---|---|---|---|---|
| A1 | 38 usos de `Alert.alert` en 11 archivos (ej. `RegisterScreen.js:24-40`, `EditUserScreen.js:128`, `AjustesCuentaScreen.js:34-67`, `RecuperarPasswordScreen.js:22-30`, `HomeScreen.js:119,127`) | En web `Alert.alert` no hace nada: no se ven validaciones ni errores y no se puede eliminar perfil ni cuenta | Helper propio para avisar y confirmar | Confirmado |
| A2 | `components/form/DatePickerField.js:65` | En web el selector de fecha no existe y la fecha es obligatoria: no se puede crear un perfil | Campo de fecha para web | Confirmado |
| A3 | `components/SideMenu.js:66`, `screens/LogrosScreen.js:43`, `screens/EditUserScreen.js:107` | `popTo` reemplaza la pantalla actual si el destino no está abierto. Desde Home, menú > Configuración deja solo esa pantalla y al guardar no vuelve. En Android, "atrás" puede cerrar la app | Definir cómo debe funcionar "atrás" | Confirmado |
| A4 | `screens/CreateUserScreen.js:65`, `EditUserScreen.js:27`, `SelectUserScreen.js:32-37` | Tras crear un perfil, Configuración cree que se vino de la selección de perfiles, y esa lista no muestra el perfil nuevo | Reiniciar el historial en Home y refrescar la lista | Confirmado |
| A5 | `screens/HomeScreen.js:108-115` | El "atrás" de Android sigue capturado por Home aunque haya otra pantalla encima (lección, Solicitudes) | Escucharlo solo con Home enfocada | Confirmado; probar en celular |
| A6 | `screens/HomeScreen.js:45,141,149` | Si falla la carga de un curso sin datos guardados, queda girando para siempre. En la lista de cursos, el error muestra un curso de relleno sin aviso | Error con "Reintentar" | Confirmado |
| A7 | `hooks/useRiff.js:74-77` (mismo patrón en `useRitmo.js`) | Si entra una llamada o se cambia de app, el reloj del micrófono queda atrasado y las notas dejan de coincidir | Reiniciar el reloj o pausar el riff | Confirmado; probar en celular |
| A8 | `utils/ruidoAmbiente.js:24-30`, `hooks/useRuidoAmbiente.js:50-57` | La medición no guarda la hora y nunca vence, contra la sección 8 de CLAUDE.md. La limpieza además vuelve a guardar el perfil precargado | Guardar fecha, vencer y testear | Confirmado |
| A9 | `screens/LeccionScreen.js:206-211`, `components/leccion/PracticaConDeteccion.js:156-173`, `RiffStep.js:252` | Si falla el guardado y se toca "Cerrar" en vista inmersiva, no queda cómo reintentar | Mantener un botón "Terminar" | Confirmado |
| A10 | Backend (`POST /cuentas/refresh`) y `api/tokenSesion.js:140` | El backend responde 401 ante cualquier error, incluso si Supabase está caído, y la app cierra la sesión | Corregir en el backend | Confirmado en ambos códigos |

### Prioridad media

**Estilos**
- `StyleSheet.absoluteFillObject` no existe en React Native 0.88.1 nativo: `components/Background.js:41`, `PermisoMicrofonoModal.js:54`, `leccion/VideoStep.js:106`. Usar `StyleSheet.absoluteFill`. Cambia el aspecto en el celular. (Confirmado)

**Micrófono y lecciones**
- `hooks/useMicrofono.js:26`: sigue abierto si un link de invitación abre otra pantalla encima, y el medidor de ruido puede abrir otro. Una solución anterior se revirtió (commit `b8eaee6`): conversarlo antes de reponerla. (Confirmado)
- `components/leccion/RiffStep.js:138-156`, `hooks/useRiff.js:169-170`: pausar durante "volvamos" reinicia todo el riff. (Confirmado)
- `components/leccion/EstadoDeteccion.js:105-107`: ofrece "Abrir ajustes" cuando todavía se podría pedir el permiso. (Confirmado; efecto en iOS: sospecha)
- `screens/LeccionScreen.js:107-110`, `utils/practicaEscucha.js:11`: en clases que mezclan quiz y práctica se pide el permiso estando en el quiz. (Confirmado)
- `hooks/useMicrofono.js:60-80`: pausar y reanudar muy rápido podría dejar "escuchando" con el micrófono apagado. (Sospecha)

**Chat y grupos**
- `screens/GrupoChatScreen.js:84`: al volver al chat pide la última página (50) en vez de lo posterior al último mensaje; si llegaron más, quedan huecos. La consulta de cada 5 s sí se pone al día. (Confirmado)
- `GrupoChatScreen.js:29`: la expulsión se detecta por texto. El backend hoy responde "No tienes permisos para modificar este perfil." y la app lo tomaría como expulsión. (Confirmado)
- `GrupoChatScreen.js:178`: se borra lo escrito mientras se enviaba el mensaje anterior. (Confirmado)
- `GrupoChatScreen.js:236-249`: cada tecla redibuja toda la lista de mensajes. (Confirmado el redibujado)
- `components/grupos/PanelGrupo.js:66-97`: si el ranking no cargó, se ofrece crearlo como si no existiera. (Confirmado)
- `PanelGrupo.js:101-105`: "Salir del grupo" no se puede cancelar. (Confirmado)
- `components/grupos/CrearGrupo.js:24-37`: un error al cargar amigos se ve como "no tenés amigos", sin reintento. (Confirmado)

**Estados de error sin "Reintentar"** (sección 13 de CLAUDE.md)
- `RankingScreen.js:33`, `RankingGrupoScreen.js:116`, `ProgresoScreen.js:42`, `SolicitudesScreen.js:118`, `PerfilPublicoScreen.js:133`, `InvitacionAmigoScreen.js:98`, `GrupoChatScreen.js:264`, `CancionScreen.js:174`, `leccion/CancionStep.js:34-43`.
- Estados engañosos: `SelectUserScreen.js:63-74` (parece que no hay perfiles), `ProgresoScreen.js:24-30` (muestra todo en cero), `AgregarAmigoScreen.js:30-43` (queda "Generando tu link...").

**Otros**
- `components/form/AvatarPicker.js:25-37`: en web las fotos no cuadradas probablemente se deforman. (Sospecha)
- `components/grupos/DatosGrupo.js:19-34`: el teclado puede tapar campos en "Administrar grupo"; revisar también `EditarRankingModal`. (Sospecha)
- `hooks/useInvitacionLink.js:50-55`: la invitación se abre con el último perfil antes de elegir quién toca. (Sospecha / decisión de producto)

### Prioridad baja

**Sesión y datos**
- `context/AuthContext.js:96-103`: si falla `borrarSesion()` no se limpia el resto.
- `api/tokenSesion.js:140-142`: un refresh viejo que falla puede cerrar una sesión nueva (caso muy angosto).
- `api/tokenSesion.js:55-67`: si falla la primera lectura del almacenamiento, el error queda guardado hasta reiniciar.
- Invalidaciones faltantes: `rankingsService.invitar` no refresca `misGrupos`; la expulsión no refresca rankings; `editarPerfil` no refresca `rankingGrupo`, `misGrupos` ni `amigos`; `chequearRacha` no refresca `resumen` ni rankings.
- `services/leccionesService.js:156-159`: en el camino de respaldo los errores salen en inglés.
- `services/googleAuthService.js:17,60`: quedan `console.log` marcados como temporales; línea 57 arma la URL fuera de `ENDPOINTS`.
- `hooks/useAlternarFavorita.js:18-25`: tocar el corazón antes de que carguen las favoritas asume "no favorita". (Sospecha)

**Pantallas y componentes**
- `AgregarAmigoScreen.js:45,101`: posible doble envío con el teclado. Línea 67: error en inglés en navegadores sin `navigator.share`.
- `LoginScreen.js:68,75`: se puede lanzar login con email y con Google a la vez.
- `SolicitudesScreen.js:51-61`: los botones se rehabilitan antes de llegar la lista nueva; el error persiste al cambiar de pestaña.
- `SelectUserScreen.js:85-92`: ese `catch` nunca se ejecuta.
- `ranking/EditarRankingModal.js`: se puede repetir una acción antes del refresco.
- `LoadingModal.js:39` y `SideMenu.js:42`: la animación no mira si terminó; puede desmontarse estando visible.
- `home/CourseMap.js:19-28`: al volver de una lección no se centra la lección nueva.
- `FormScroll.js:65`: su `paddingBottom` pisa el del llamador. Líneas 12-17: el foco se avisa a todos los `FormScroll`.
- `AvatarUsuario.js`, `ProfileAvatar.js`, `canciones/PortadaCancion.js`: "foto rota" no se resetea al cambiar la url.
- `AdministrarGrupoModal`: al cambiar de pestaña se pierde lo escrito.
- `CreateUserScreen.js:42`, `EditUserScreen.js:72`, `AjustesCuentaScreen.js:19`: `Dimensions.get` no se actualiza al redimensionar en web.
- `PracticaConDeteccion.js:57-67`, `useRiff.js:124-128`: una canción sin acordes conocidos rompería la pantalla; la carga de canciones del backend hoy lo impide.
- `CancionScreen.js:143-159`: la respuesta tardía puede cambiar el ejercicio a mitad. (Sospecha)
- `LeccionScreen.js:179-181`: las lecciones de respaldo igual llaman a la racha.
- `HomeScreen.js:55,188`: pide el micrófono al abrir el listado de cursos; choca con la sección 8. Decidir si es intencional.
- `useRitmo.js:131`: un temporizador no se limpia al desmontar. (Sospecha)

**Accesibilidad y detalles**
- `Button` sin `accessibilityRole`; círculos de `CourseMap` sin etiqueta; chips, ítems de menú y filas de amigos sin rol ni estado; el corazón de `TarjetaCancion.js:39` quizá no sea alcanzable con lector de pantalla.
- `canciones/Rasgueo.js:9`: el golpe `X` se lee como "sin tocar".
- `AnimacionRacha.js` (antes `StreakPopup.js`, ~318): el título no usa `FUENTE_TITULO`.
- `DatePickerField.js`: usa `onChange`, que está obsoleto.

---

## 2. Código sin uso

No hay pantallas registradas sin acceso ni archivos de `src/` huérfanos.

| Qué | Dónde | Nota |
|---|---|---|
| `ACORDES_RESPALDO`, `FORMAS_ACORDES`, `objetivoDeAcorde`, `tituloDeAcorde`, `extraerAcordes`, `acordesDeRespaldo`, `acordeAlAzar`, `preguntaDeAcorde` | `utils/acordes.js` | Cerca de la mitad del archivo; solo tests |
| `REFERENCIAS_RASGUEO` | `data/canciones.js:31` | Nadie |
| `CUENTA_RASGUEO`, `acordesSinForma`, `VELOCIDADES.doble` | `utils/canciones.js` | Nadie o solo tests |
| `compararConCuerda` | `utils/afinador.js:217` | Solo tests |
| `encontrarFundamentales` | `utils/deteccionSonido.js:353` | Solo tests |
| `olvidarRuido` | `utils/ruidoAmbiente.js:28` | Solo tests; serviría para A8 |
| prop `onElegir` y su capa táctil | `leccion/GuitarNeck.js` | Nadie la pasa |
| `notaEsperada` | `services/leccionesService.js:96` | Se arma y no se lee |
| `hideStreak` (hoy `ocultarRacha`) | `context/StreakContext.js:39` (hoy `RachaContext.js`) | Nadie lo consume |
| import `View` | `leccion/MenuPausa.js:4` | Sin uso |
| `export default`, prop `style` | `components/Background.js` | Sin uso |
| ícono `fiesta` | `icono/trazos.js:63` | Sin uso |
| `PaisField.label`, `ClaveDeSol.color`, `TarjetasSkeleton` `cantidad`/`ancho`/`alto` | componentes | Nadie las pasa |
| `flame_off.png`, `flame_on.png`, `splash-icon.png` | `assets/` | Sin referencia |
| `react-native-url-polyfill` | `package.json` | No se importa |
| `@expo/ngrok` | `package.json` | Solo sirve con `--tunnel`; preguntar |
| `prototipos/deteccion-sonido/` | raíz | Nadie lo usa |

- Exports de más (se usan dentro del archivo): `Skeleton.js:7`, `queryClient.js:22`, `useRiff.js:15,17`, `cortina.js:10`, `EstadoDeteccion.js:21`, `GuitarraIlustrada.js:97`, `actividades.js:33` y varias constantes de `riff.js`, `canciones.js`, `ritmo.js`, `deteccionSonido.js`.
- No borrar aunque no se importen: `react-dom`, `react-native-web`, `react-native-screens`, `expo-asset`.
- `hooks/useDropDown.js`: la lógica de "un solo desplegable abierto" hoy no aporta, hay uno solo por pantalla.
- Respaldos para "backend viejo" que podrían sobrar (`perfilesService.js:11-20,56-60`, `leccionesService.js:148-180`, `rankingsService.js:23`): antes de borrarlos, confirmar el servidor desplegado y los datos ya guardados en los celulares.

---

## 3. Optimizaciones

**Pedidos al servidor**
- `services/gruposService.js:53`: cada mensaje enviado vuelve a bajar todos los grupos con sus fotos (base64, hasta 200 KB cada una).
- `HomeScreen.js:24,50`: cada 30 s baja las solicitudes completas, con avatares, solo para el número de la campanita. No existe una ruta de conteo y el backend no limita el tamaño del avatar.
- `hooks/useGrupoAlDia.js:8`: detalle del grupo, con foto y miembros, cada 15 s.
- `GrupoChatScreen.js:139`: mensajes cada 5 s sin esperar al pedido anterior.
- No hay `focusManager` ni `onlineManager`: las consultas periódicas no se enteran del segundo plano ni de que volvió internet.
- Abrir un curso vuelve a pedir la lista de cursos; el prefetch de `HomeScreen.js:71-79` la pide dos veces.
- `GrupoChatScreen.js:83-84`: detalle y mensajes en serie; podrían ir juntos.
- No usan la caché existente: `CancionScreen.js:142-157` (`useCancion`), `CrearGrupo` y `AgregarMiembros` (`useAmigos`), `GrupoChatScreen.js:57-63` (ranking).
- `LeccionScreen.js:165-167`: saltear en cadena invalida todo cada vez.
- Solo los mensajes del chat tienen paginación.

**Dibujado y batería**
- `hooks/useAfinador.js:19`: redibuja todo el afinador unas 10 veces por segundo. Redondear o aislar la lectura.
- El afinador sigue escuchando después de "¡Listo!".
- `MedidorDeRuido` analiza audio sin parar en los menús. Cambiarlo cambia el comportamiento: preguntar antes.
- `CancionesScreen.js:104,177`: `abrir` se crea en cada render y anula el `memo` de `TarjetaCancion`; `?? []` rompe los `useMemo` sin datos.
- Chat: separar la caja de texto y poner `memo` en `MensajeChat`.

---

## 4. Repeticiones para unificar

| N.º | Qué se repite | Dónde | Propuesta |
|---|---|---|---|
| 1 | Contenedor, botones "Atrás"/"Saltear"/"Terminar" | 7-8 pasos de `components/leccion/` | `PasoLayout` y `BotonesPaso` |
| 2 | Márgenes `Math.max(insets…, 20)` a mano | `AfinadorScreen`, `AgregarAmigoScreen`, `CancionesScreen`, `CancionScreen`, `GrupoChatScreen`, `GruposScreen`, `InvitacionAmigoScreen`, `PerfilPublicoScreen`, `ProgresoScreen`, `SolicitudesScreen`, `MensajeForm` | Usar `useMargenesSeguros` o un `Pantalla` |
| 3 | Cargando, error y vacío | listados y pantallas de datos | `EstadoLista` con "Reintentar" |
| 4 | Pestañas y selectores | `GruposScreen`, `SolicitudesScreen`, `AdministrarGrupoModal`, `PanelGrupo`, `MensajeForm`, `EditarRankingModal` | `Pestanas` / `Chips` |
| 5 | Cartel modal; `supportedOrientations` en 11 modales con listas distintas | `DetalleLogroModal`, `AdministrarGrupoModal`, `EditarRankingModal` y otros | `ModalTarjeta` y una constante |
| 6 | Ejecutar acción con ocupado y error | `PerfilPublicoScreen`, `InvitacionAmigoScreen`, `SolicitudesScreen`, `GrupoChatScreen`, modales de grupo y ranking | `useAccion` |
| 7 | Confirmar con dos toques | `MiembrosAdmin`, `EditarRankingModal`, `PanelGrupo`, `RankingGrupoScreen` | `BotonConfirmar` |
| 8 | Temporizador "puede saltear" (4) y auto-terminar (5) | pasos de lección | `useTrasDemora`, `useAutoTerminar` |
| 9 | Reloj por muestras del micrófono | `useRiff`, `useRitmo` | Helper puro con test (ayuda con A7) |
| 10 | Mensajes y estados de permiso | `RiffStep`, `RitmoStep`, `PrimeraCuerdaModal`, `usePermisoMicrofono` | Constantes compartidas |
| 11 | Formulario de perfil y tarjeta de vidrio | Create/Edit/Ajustes/Login/Register/Recuperar | `FormularioPerfil`, `TarjetaVidrio` |
| 12 | Carga manual con `useFocusEffect` | `PerfilPublicoScreen`, `InvitacionAmigoScreen`, `AgregarAmigoScreen` | React Query en `useConsultas` |
| 13 | `try/catch` en services en vez de `pedir`/`modificar` | `authService`, `perfilesService`, `leccionesService`, `rachaService` | Usar los helpers (cuidando `codigo` en login) |
| 14 | Avatar rehecho | `menu/SideMenuHeader.js`, `RankingGrupoScreen.js:97-103` | `AvatarUsuario` |
| 15 | Interruptor con texto | `ModoZurdoField`, `AjustesGrupo`, `EditUserScreen` | `FilaInterruptor` |
| 16 | Botón chico con estilos pisados | varios | `Button` con `tamano="chico"` |
| 17 | Formas de acordes en dos lugares | `utils/acordes.js`, `data/canciones.js` | Una sola fuente |
| 18 | Colores a mano, sin archivo central | toda la app | `theme/colores.js` |
| 19 | Menores | `CrearGrupo` usa 3/50/200 teniendo constantes; header de ngrok repetido; "curso actual" duplicado; `MenuItem`/`SubMenuItem` casi iguales | Reutilizar |

---

## 5. Configuración

- `.claude/settings.json` está en `.gitignore` pero versionado.
- `app.json` tiene `userInterfaceStyle: "light"` sin `expo-system-ui`: Android podría ignorarlo. (Sospecha)
- `eas.json`: `development` es idéntico a `preview`.
- `.gitignore` repite patrones de `.env`.
- `utils/errorUtils.js` y `utils/precarga.js` no tienen test.
- El test de `prototipos/` no está en `npm test` (13 de 13 pasan corrido aparte).

---

## 6. Cruce con el backend

| Tema | Respuesta según el código del backend |
|---|---|
| Rutas | Todas las que llama la app existen |
| Cambiar contraseña | No cierra sesiones ni devuelve tokens. Contraseña incorrecta: 403 |
| "Contraseña incorrecta" | También aparece si Supabase falla o hay demasiados intentos |
| Refresh | 401 ante cualquier error (ver A10) |
| Mensajes | `limit` 50 por defecto, 100 máximo. Con `despues` no indica si quedan más |
| Códigos de error | Solo existe `EMAIL_NO_CONFIRMADO` |
| Fotos | Grupos: base64 hasta 200 KB. Avatares: base64 sin límite. Portadas: URL o null (hoy null) |
| Conteo de solicitudes | No existe |
| Nombres | Perfiles y amigos: `avatarUrl`. Ranking: `avatar_url`, clave `participantes`, `username`, siempre con `id` |
| Estrellas y favoritas | Objeto `{cancionId: n}` y lista de ids de texto |
| Canciones | La carga rechaza acordes sin forma |
| `POST /cuentas/registrar` | Promete `data.cuenta` y no lo manda; la app no lo lee |

**Decisión pendiente:** el backend propone un campo `codigo` estable en los errores. Se recomienda: hoy la app decide leyendo el texto (`leccionesService.js:185`, `GrupoChatScreen.js:29`). Requiere cambios en los dos repos.

---

## 7. Orden sugerido

1. Navegación y carga infinita (A3 a A6).
2. Cierre de sesión indebido (A10, en el backend).
3. Audio (A7 a A9), probando con celular y guitarra.
4. Chat: hueco de mensajes y falsa expulsión.
5. Web (A1 y A2), si se va a publicar.
6. Limpieza y unificación (secciones 2 y 4).

Cada cambio de esta lista se conversa antes de hacerlo (sección 3 de CLAUDE.md).
