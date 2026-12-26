# Actualizaciones del frontend

Solo cambios de la app (este repo). Lo más nuevo va arriba. Cada entrada lleva fecha y hora. Lo que falta hacer o probar está en `PENDIENTES.md`. Los cambios del backend están en el `ACTUALIZACIONES.md` de BACKEND_MELODIKA.

## 2026-12-26 00:18 · La app apunta al backend publicado

- `SERVER_URL` pasa de la IP de una compu a `https://api.melodika.app/api`. Las direcciones locales quedan comentadas.
- Archivos: `src/config/api.js`, `CLAUDE.md` (§10) y `MDs/PENDIENTES.md`.
- **Falta probar en el celular.**

## 2026-12-25 23:05 · Pantalla "Antes de empezar": aceptar los términos

- Antes de entrar (y de crear el primer perfil) hay que aceptar los términos: cuentas nuevas, existentes y de Google. El backend guarda la fecha y la versión.
- Sin internet o con el servidor caído entra igual quien ya los había aceptado en ese celular; si no, ve el error con [Reintentar]. Siempre está [Cerrar sesión].
- La casilla (términos y política de privacidad) es la misma que la del registro.
- Archivos: nuevos `screens/cuenta/TerminosScreen.js`, `components/form/CasillaTerminos.js`, `hooks/cuenta/useTerminos.js`, `services/cuenta/terminosService.js`, `utils/cuenta/terminos.js` y su test; `AppNavigator.js`, `RegisterScreen.js`, `config/api.js` y `CLAUDE.md`.
- [x] Tests y `npx expo export` sin errores. Migración 025 aplicada en la base. **Falta probar en el celular.**

## 2026-12-25 23:00 · Antes de publicar: privacidad, pantalla de recuperación, paquetes y permiso

- **Política de privacidad en la app:** enlace en la casilla del registro y en el menú → Soporte.
- **"Algo se rompió":** si una pantalla falla al dibujarse, aparece un aviso con [Reintentar] en vez de quedar en blanco. No manda nada a ningún servicio de errores.
- **Paquetes:** `npx expo install --fix` y `npm audit fix` (sin `--force`). Los avisos de `npm audit` bajaron de 14 (1 crítico) a 9 (2 altos). Los que quedan piden cambios que romperían la app o no tienen arreglo.
- **Permiso de Android:** se bloquea `SYSTEM_ALERT_WINDOW`.
- Archivos: `App.js`, `app.json`, `package.json`, `package-lock.json`, `config/api.js`, `RegisterScreen.js`, `SideMenu.js`, nuevo `components/ui/estados/PantallaRecuperacion.js` y `CLAUDE.md`.
- [x] Tests 546/546, `npx expo export` de Android y de iOS sin errores y el permiso figura como quitado en la configuración generada. **Falta recompilar y probar en el celular.**

## 2026-12-24 · Pendientes: corregida la prueba del afinador

- Pedía comprobar una regla que se había deshecho (no aprobar con el sonido apagándose). Ahora pide comprobar que una Mi no apruebe la otra.
- Archivos: `MDs/PENDIENTES.md`.

## 2026-12-24 · Logros por categorías y podio en "Mis rankings"

- **Logros:** separados en Cursos, Canciones, Constancia y Experiencia, con las mismas tarjetas.
- **Mis rankings:** lista a la izquierda y podio del elegido a la derecha, con cuánto XP te separa de quien tenés arriba y [Ver ranking completo].
- Progreso no cambió. Sin cambios en el backend.
- Archivos: `LogrosScreen.js`, `utils/logros.js`, `RankingScreen.js`, `utils/social/ranking.js`, nuevos `components/ranking/PanelPodio.js` y `PodioRanking.js`, sus tests y `CLAUDE.md`.
- [x] Tests 546/546 y `npx expo export --platform android` sin errores. Falta probar en el celular.

## 2026-12-24 · Confirmado: salir de la app a mitad de una canción

- El usuario confirmó que ya funciona. Se sacó de los pendientes y de los recordatorios.
- Archivos: `CLAUDE.md`, `MDs/PENDIENTES.md`.

## 2026-12-24 · Recordatorios en CLAUDE.md

- Sección 15 nueva: diseño de Logros, Progreso y Ranking, y pruebas que faltan. Cada uno se borra al hacerlo.
- Archivos: `CLAUDE.md`.

## 2026-12-24 · Afinador: corregida la causa de que aprobara las dos Mi

- **Causa:** la comparación que decide "afinada" ignoraba cualquier cantidad de octavas, así que las correcciones de la detección no tenían efecto. Venía así desde antes.
- **Ahora:** tolera una sola octava. Si suena la otra Mi, no se muestra ni se aprueba.
- Con lecturas del iPhone y guitarra criolla se comprobó que la detección distingue las dos cuerdas. Probado en el iPhone con guitarra criolla: funciona.
- Archivos: `actividades.js`, `useAfinacionGuiada.js`, sus tests, `afinador.test.js`, `CLAUDE.md` §8.

## 2026-12-24 · Afinador: las dos cuerdas Mi se distinguen por los armónicos

- **Qué pasaba:** seguía aprobando una Mi por la otra. El micrófono pierde graves y la 6ta se leía una octava arriba, como si fuera la 1ra.
- **Ahora:** en las dos Mi se miran los armónicos que solo tiene la grave. Reemplaza al rechazo por octavas de la entrada de abajo.
- Archivos: `afinador.js`, `afinador.test.js`, `CLAUDE.md` §8.
- Ajustado y probado con grabaciones reales de las dos cuerdas Mi (Universidad de Iowa, fuera del repo): ninguna aprueba a la otra. Falta probarlo en el celular.

## 2026-12-24 · Afinador: vuelve el rechazo por octavas

- Afinando la 6ta, la 1ra no la aprueba, y al revés. La regla de aprobar solo con el sonido fuerte sigue deshecha.
- Archivos: `afinador.js`, `afinador.test.js`, `CLAUDE.md` §8.

## 2026-12-24 · El afinador vuelve a como estaba antes

- **Por qué:** con los cambios de hoy no funcionaba bien.
- **Se deshizo:** aprobar solo con el sonido fuerte y rechazar la misma nota a dos octavas o más. Las dos anotaciones de más abajo sobre el afinador ya no valen.
- **Vuelve a pasar:** puede aprobar una cuerda mientras se apaga, y la 1ra puede aprobar la 6ta (y al revés).
- La escucha de notas y acordes no usaba esos cambios.
- Archivos: `afinador.js`, `useAfinador.js`, `useAfinacionGuiada.js`, `afinador.test.js`.

## 2026-12-24 · Respuestas a las dudas: copiar link, campanita, canciones y afinador
- **Copiar solo el link** copia de verdad (paquete nuevo `expo-clipboard`: **hay que recompilar**).
- **Campanita:** el número cuenta solicitudes, grupos con mensajes sin ver y clases pendientes.
- **Aprender canciones:** el acorde tiene que sonar bien, sin tiempos; "Siguiente" aparece a los 20 s o sin micrófono.
- **Afinador:** la 1ra ya no aprueba la 6ta, ni al revés.
- **Canciones, salir a la mitad:** el menú de pausa se abre recién al volver a la app (causa sin confirmar en el celular).
- **CLAUDE.md:** mástil, afinador, aprender canciones, notificaciones, invitación y clase salteada.
- Archivos: `AgregarAmigoScreen.js`, `useNotificaciones.js`, `HeaderHome.js`, Inicio, Cursos, `PracticaConDeteccion.js`, `afinador.js`, `RiffStep.js`, `useMicrofono.js`, nuevo `hooks/ui/useAppActiva.js`, `package.json`.
- [x] Tests 538/538 y `npx expo export --platform android` sin errores.

## 2026-12-24 · Arreglos de las notas de prueba
- **Afinador y primera afinación:** solo aprueba con el sonido fuerte, no con la cola que se apaga.
- **Mástil:** la 1ra cuerda arriba y la 6ta abajo (ver la duda en `PENDIENTES.md`).
- **Cambios de acordes:** alternar entre dos acordes es una sola consigna. Al aprender una canción ya no se exigen las pasadas.
- **Pausa:** si se sale de la app en medio de un riff, se abre el menú de pausa.
- **Clases salteadas:** al entrar al curso siguiente, aviso para terminar la pendiente.
- **Campanita:** abre una ventana con solicitudes, mensajes nuevos de grupos y clases pendientes.
- **Chicos:** "Género (opcional)", octágono de "Nuevo perfil", cartel "Sin conexión" que tapaba el título, aviso del micrófono, logro repetido ("Primera lección"), lista de miembros del chat, "Copiar solo el link".
- **Orden:** lo repetido entre Inicio y Cursos pasó a `useTutorialEnPantalla`, y abrir una clase pendiente a `useAbrirPendiente`.
- Archivos: `git status` (afinador, mástil, práctica, riff, Inicio, Cursos, grupos, avisos); nuevos `ModalNotificaciones.js`, `useNotificaciones.js`, `useAbrirPendiente.js`, `useTutorialEnPantalla.js`.
- [x] Tests 536/536 y `npx expo export --platform android` sin errores. Falta probar en el celular y con guitarra.

## 2026-12-24 · Los .md pasan a `MDs/` y el informe de pruebas queda en el backend (sin cambios en la app)
- `ACTUALIZACIONES.md`, `PENDIENTES.md` y `optimizacion.md` pasaron de la raíz a `MDs/`. `CLAUDE.md`, `AGENTS.md` y los `SKILL.md` se quedan donde están, porque si se mueven dejan de cargarse.
- El informe de qué probar (app y backend juntos, del 3 al 24 de diciembre) está en `BACKEND_MELODIKA/MDs/INFORME_PRUEBAS.md`.
- Archivos: `CLAUDE.md` (§5 y §12), las 3 skills y `MDs/PENDIENTES.md` (ruta a `despliegue.md` del backend).
- [x] Tests 533/533.

## 2026-12-23 · Ramas unidas a `main`
- `inicio-y-perfil` (que ya incluía `tutorial` y `montserrat`) se unió a `main`: Inicio y Mi perfil nuevos, tutorial de bienvenida, letras y arreglos.
- En `main`, `src/config/api.js` sigue con el backend que ya tenía activo (el de Gasti); la IP de la compu de Federico queda comentada. En `inicio-y-perfil` sigue activa la de Federico.

## 2026-12-23 · Arreglo: "Cambiar perfil" desde el menú trababa la app en iPhone
- La pregunta "¿Cambiar de perfil?" se abría mientras el menú todavía se estaba cerrando. iPhone no puede abrir una ventana mientras otra se cierra: la pantalla dejaba de responder a los toques. Ahora la pregunta espera a que el menú termine de cerrarse (`onDismiss` en iPhone, con un plazo de respaldo; en Android, el final de la animación).
- Archivos: `src/components/menu/SideMenu.js`, `PENDIENTES.md`.
- [x] Tests 533/533, `npx expo export --platform android` y la versión de iPhone compilan sin errores. Confirmado por el usuario en el iPhone.

## 2026-12-23 · Letra secundaria: Lato en los textos, Montserrat en los títulos
- El usuario pidió una tipografía secundaria y eligió Lato probando varias en el celular (antes se probó y descartó Nunito). Los títulos siguen en Montserrat y todo lo demás (párrafos, botones, listas, campos) pasa a Lato, que es más angosta.
- `Texto.js` pone Lato según el `fontWeight`, y Montserrat si el estilo lleva `FUENTE_TITULO`. Un texto adentro de otro sigue con la letra del de afuera.
- 11 títulos que eran solo texto en negrita ahora llevan `FUENTE_TITULO` (ej. "Seguir aprendiendo", "¡Guitarra afinada!", "Elegí integrantes").
- Paquete nuevo: `@expo-google-fonts/lato` (3 grosores: Lato no tiene 500, 600 ni 800, se usa el más parecido). De Montserrat quedan solo los 2 que se usan.
- Archivos: `src/theme/fuentes.js`, `src/utils/fuentePorPeso.js` y su test, `src/components/ui/Texto.js`, `package.json`, `package-lock.json`, comentarios en `App.js` y `AnimacionRacha.js`, `CrearGrupo.js`, `RiffStep.js`, `RitmoStep.js`, `VideoStep.js`, `AfinacionStep.js`, `AfinadorScreen.js`, `CancionScreen.js`, `AgregarAmigoScreen.js`, `PerfilPublicoScreen.js`, `TarjetaSeguirAprendiendo.js`, `DatePickerField.js`, `CLAUDE.md` §5 y §9, `PENDIENTES.md`.
- [x] Tests 533/533 y `npx expo export --platform android` sin errores. Falta verlo en los celulares.

## 2026-12-23 · Montserrat queda como letra de la app (unión de `montserrat` con `inicio-y-perfil`)
- El usuario la probó en el celular y la eligió. Se unió la rama `montserrat` con `inicio-y-perfil`, que ya tenía los últimos arreglos del tutorial. La Noto Serif sale de la app.
- La pregunta "¿Salir del tutorial?" se había creado después de abrir la rama y seguía con la letra del celular: ahora también usa Montserrat.
- Archivos: `src/components/tutorial/ConfirmarSalidaTutorial.js`, `CLAUDE.md` §5, `PENDIENTES.md` y los de la entrada de Montserrat de más abajo.
- [x] Tests 533/533 y `npx expo export --platform android` sin errores. Falta revisar en los celulares los textos ajustados.

## 2026-12-22 · Paso 23 ("En pausa") al costado del menú de pausa en cualquier celular
- Con 150 todavía no entraba en celulares chicos: al costado del menú de pausa quedan unos 130 puntos en un iPhone SE o en un Android de 640 con la barra de botones al costado. Ahora el cartelito se angosta hasta 110 (`ANCHO_MINIMO_CARTELITO`) y, si queda más angosto que 200, pasa a una **versión compacta**: letra un poco más chica, "Paso N de M" debajo del título, "Siguiente" a todo el ancho y "Saltear tutorial" centrado debajo. La pregunta "¿Salir del tutorial?" también tiene su versión compacta (un botón debajo del otro).
- Archivos: `src/components/tutorial/{CartelitoTutorial,ConfirmarSalidaTutorial}.js`, `tests/utils/tutorial/posicionCartelito.test.js` (el paso probado en 5 celulares: iPhone 15, iPhone 13, iPhone SE, Android chico con barra al costado y Android con cámara en pantalla).
- [x] Tests 526/526. Falta verlo en los celulares.

## 2026-12-22 · Paso 23 ("En pausa") otra vez al costado del menú de pausa
- En iPhone con isla dinámica, a cada costado del menú de pausa quedan unos 177 puntos (zona segura incluida). El cartelito solo se angostaba hasta 200, así que no entraba y caía encima del menú. Ahora se angosta hasta 150 (`ANCHO_MINIMO_CARTELITO`): queda al costado, sin mover el menú de pausa.
- Archivos: `src/components/tutorial/CartelitoTutorial.js`, `tests/utils/tutorial/posicionCartelito.test.js` (caso de un iPhone 15 apaisado).
- [x] Tests 522/522. Falta verlo en el iPhone.

## 2026-12-22 · Tutorial: siempre pregunta antes de salir, cartelito del menú a la altura de la opción y zona segura
- **"¿Salir del tutorial?" siempre**: un agente revisor (solo lectura) recorrió todas las formas de salir. No preguntaban: "Saltear tutorial" de los cartelitos (terminaba directo), el gesto de volver de iPhone en Cursos, la clase y la clase de muestra, el "atrás" de Android en "Tocá cualquier cuerda" (pasaba al paso siguiente) y la pantalla libre en la primera clase entre "Qué hacer" y "Las cuerdas". Además, en iPhone una alerta común no se ve encima del menú lateral (pasos 8 a 15) ni de una tarjeta, y apretar "atrás" dos veces mostraba la pregunta dos veces.
  - La pregunta pasa a ser un estado del tutorial (`confirmandoSalida`, `pedirSalir(alSalir?)`, `seguirTutorial`, `confirmarSalida` en `TutorialContext.js`) y la muestra lo que está a la vista: el cartelito (`CartelitoTutorial`), la invitación a la clase de muestra (`BienvenidaTutorial.js`) o "Tocá cualquier cuerda" (`PrimeraCuerdaModal`, props `onAtras` y `reemplazo`), con la pieza nueva `components/tutorial/ConfirmarSalidaTutorial.js`. Mientras pregunta, lo de abajo no responde. Un segundo pedido no la duplica.
  - Salir de Cursos, de la clase o de la clase de muestra (gesto de iPhone, "← Volver", el menú) se frena y pregunta; si confirma, recién ahí sale (`hooks/tutorial/useConfirmarSalidaTutorial.js`, con `usePreventRemove` de React Navigation; usado en `useTutorialEnLeccion` y `CursosScreen`).
  - En la primera clase, si el tutorial pasa a "Las cuerdas" con la clase todavía en la explicación, la clase pasa sola a la práctica (`useTutorialEnLeccion(pasoLeccion, irAPractica)`, `LeccionScreen.js`).
- **Segunda revisión del agente** (verificó los arreglos leyendo el código y React Navigation): se corrigió un caso nuevo en que la persona quedaba trabada. En la primera clase con guitarra, si afina las 6 cuerdas antes de tocar "Siguiente", la clase termina sola y el cierre no muestra cartelitos: ahora el tutorial pasa directo a la tarjeta final y deja de frenar la salida (`irAlFinal` en `recorrido.js` y `TutorialContext`; `useTutorialEnLeccion(paso, { irAPractica, terminada })`). Además: Cursos frena la salida solo con un cartelito de Cursos o la invitación a la vista; en Inicio, el "atrás" espera mientras se prepara "Tocá cualquier cuerda"; con la pregunta abierta, otro "atrás" equivale a "Seguir con el tutorial"; la salida frenada no se repite si la pantalla ya se fue; en la tarjeta final la salida pedida sigue; "Tocá cualquier cuerda" no escucha mientras pregunta. Tests 521/521 y export de Android sin errores.
- **Cartelito del menú lateral**: en la misma columna, a la derecha del menú, pero ahora baja hasta la opción (antes quedaba fijo en el medio y en los pasos 13 a 15 no llegaba).
- **Isla dinámica**: los cartelitos se ubican adentro de la zona segura de la pantalla (`enZonaSegura` en `posicionCartelito.js`, con `useSafeAreaInsets` en `CapaTutorial`), así no quedan debajo de la isla, la cámara o la barrita de abajo.
- Archivos: `src/context/TutorialContext.js`, `src/components/tutorial/{ConfirmarSalidaTutorial,CartelitoTutorial,CapaTutorial,BienvenidaTutorial}.js`, `src/components/microfono/PrimeraCuerdaModal.js`, `src/hooks/tutorial/{useConfirmarSalidaTutorial,useTutorialEnLeccion}.js`, `src/screens/aprender/{InicioScreen,CursosScreen,LeccionScreen}.js`, `src/utils/tutorial/posicionCartelito.js`, `tests/utils/tutorial/posicionCartelito.test.js`, `CLAUDE.md` §4 y §5.
- [x] Tests 519/519 y `npx expo export --platform android` sin errores. Falta probarlo en los dos celulares (lo prueba el usuario).

## 2026-12-22 13:20 · Montserrat en toda la app (rama `montserrat`)
- **Qué cambió**: todos los textos de la app usan Montserrat, que viene adentro de la app, y los títulos van en Montserrat negrita. Reemplaza a la Noto Serif de los títulos y a la letra del sistema del resto.
- **Por qué**: cada celular mostraba su propia letra (en un Motorola con el tema "Rookery" todo salía en otra letra, en otros Android Roboto, en iPhone San Francisco y Georgia). Con una sola familia adentro de la app se ve igual en todos.
- **Cómo funciona**: nuevo `src/components/ui/Texto.js` con `Text` y `TextInput`, que envuelven a los de React Native y eligen el archivo de Montserrat según el `fontWeight` del estilo (`utils/fuentePorPeso.js`: hasta 400 Regular, 500 Medium, 600 SemiBold, 700/bold Bold, 800-900 ExtraBold), dejando `fontWeight: 'normal'` para que el celular no le sume una negrita falsa. Un estilo con otra `fontFamily` se respeta; un Text adentro de otro sin grosor propio hereda la letra del de afuera; `FUENTE_TITULO` sin `fontWeight` queda en negrita. `FUENTE_TITULO` pasa a ser Montserrat Bold (sus usos no cambian). El número animado de la racha usa `Animated.createAnimatedComponent(Text)` en vez de `Animated.Text`.
- **Paquete nuevo**: `@expo-google-fonts/montserrat` (con `npx expo install`); se importan solo 5 grosores por subruta (~1,7 MB). Se borró `assets/fonts/` (Noto Serif y su licencia). Hay que recompilar la app (`npm run android`; iOS con EAS).
- Archivos: nuevos `src/components/ui/Texto.js`, `src/utils/fuentePorPeso.js` y `tests/utils/fuentePorPeso.test.js`; `src/theme/fuentes.js`, `App.js` (comentario), `package.json`, `package-lock.json`, `src/components/perfil/AnimacionRacha.js`; los imports de `Text`/`TextInput` en todas las pantallas y componentes (120 archivos, con un script); borrados `assets/fonts/{NotoSerif-Bold.ttf,OFL.txt}`; `CLAUDE.md` §5 y §9.
- [x] Tests 522/522 y `npx expo export --platform android` sin errores (se empaquetan solo los 5 .ttf de Montserrat). Falta probarlo en los celulares (lo prueba el usuario).

## 2026-12-22 · Fuente de Android en los dos celulares, botones del encabezado chicos y cartelito fijo en el menú
- **Fuente de títulos**: la Noto Serif de Google Fonts (versión 2.015) resultó ser otro diseño que la letra 'serif' de Android (Noto Serif 1.07). Ahora la app trae el archivo de Android (`assets/fonts/NotoSerif-Bold.ttf`, bajado de AOSP `android13-release`, licencia OFL en `assets/fonts/OFL.txt`) y lo usa en iPhone y Android (`FUENTE_TITULO` = `'NotoSerifAndroid-Bold'`, `src/theme/fuentes.js`). Se desinstaló `@expo-google-fonts/noto-serif` (queda `expo-font`).
- **Botones del encabezado**: al revés que en la entrada anterior, todos quedan del tamaño chico que tenían la campanita, XP y racha (`ALTO_BOTON_ENCABEZADO` = 36; menú y Volver con ícono y letra un poco más chicos). `MenuButton` también se achica en las demás pantallas que lo usan.
- **Tutorial en el menú lateral**: el cartelito va siempre en la misma columna, a la derecha del menú, y baja o sube a la altura de la opción que explica (al principio quedaba fijo en el medio y en los pasos 13 a 15 no llegaba a la opción), con la flechita apuntando a ella (`posicionAlCostado` en `posicionCartelito.js`, prop `alCostadoDe` de `CapaTutorial`, que `SideMenu` usa con su ancho). Antes iba arriba, abajo o al costado según la opción.
- Archivos: `assets/fonts/{NotoSerif-Bold.ttf,OFL.txt}`, `package.json`, `src/theme/fuentes.js`, `src/components/ui/EncabezadoCentrado.js`, `src/components/home/HeaderHome.js`, `src/components/menu/{MenuButton,BotonVolver,SideMenu}.js`, `src/components/tutorial/CapaTutorial.js`, `src/utils/tutorial/posicionCartelito.js`, `tests/utils/tutorial/posicionCartelito.test.js`, `CLAUDE.md` §4 y §9.
- [x] Tests 515/515 y `npx expo export --platform android` sin errores. Falta probarlo en los celulares (lo prueba el usuario).

## 2026-12-22 · Tutorial redondeado sin rayas, encabezados centrados, botones parejos y fuente igual en los dos celulares
- **Tutorial**: lo oscuro pasa a ser un solo dibujo SVG de la pantalla con el hueco recortado con esquinas redondeadas (`caminoConHueco` en `utils/tutorial/hueco.js`), del mismo tamaño y redondeo (12) que el marco amarillo: lo iluminado coincide con el marco en iPhone y Android. Al ser una sola figura, ya no se ven en Android rayas de luz entre piezas mientras el hueco se desliza (antes eran 4 rectángulos). El deslizamiento sigue siendo de 200 ms (`interpolarHueco`; `CapaTutorial.js`).
- **Paso 23 ("En pausa")**: el menú de pausa vuelve a quedar centrado (se deshizo el corrimiento a la izquierda de la versión anterior de hoy). Ahora, si el cartelito no entra al costado de lo iluminado con su ancho (290), se angosta hasta 200 al costado con más lugar antes de ponerse encima (`anchoMinimo` en `posicionCartelito.js`, `ANCHO_MINIMO_CARTELITO` en `CartelitoTutorial.js`; el pie pasa a otra línea si no entra).
- **Encabezados centrados**: nueva pieza `components/ui/EncabezadoCentrado.js` (cálculo en `utils/encabezado.js`, `ubicarTitulo`): el título va al centro de la pantalla, mida lo que mida cada lado; si los botones no lo dejan (ej. "Tus cursos" con Volver en un iPhone), se corre lo mínimo. La usan `ScreenHeader` (todas las pantallas internas; la foto del grupo va junto al título) y `HeaderHome` (Inicio y Cursos).
- **Botones del encabezado parejos**: menú, Volver, campanita, XP y racha miden lo mismo de alto (`ALTO_BOTON_ENCABEZADO` = 42; se agrandaron campanita, XP y racha). Los "Volver" de Agregar amigo, Perfil público, Chat de grupo y Ranking del grupo pasan a ser el `BotonVolver` común; el de Canción, al mismo alto.
- **Cursos**: sale "Hola, …" (queda solo en Inicio, con `conSaludo`). La manito del saludo sale también de Inicio.
- **Inicio**: las tarjetitas de Logros, Progreso y Ranking tienen letra e ícono más chicos, y si igual no entra la letra se achica en vez de cortarse (`TarjetasAvances.js`).
- **Fuente de títulos igual en iPhone y Android**: Noto Serif en negrita viene adentro de la app (paquetes nuevos `expo-font` y `@expo-google-fonts/noto-serif`, solo el archivo 700Bold) y `App.js` la carga antes de mostrar nada (si fallara, arranca con la letra del sistema). `FUENTE_TITULO` = `'NotoSerif_700Bold'`. `npx expo install` sumó el plugin `expo-font` en `app.json`. Hay que recompilar la app (`npm run android`; iOS con EAS).
- Archivos: `App.js`, `app.json`, `package.json`, `src/theme/fuentes.js`, `src/components/tutorial/{CapaTutorial,CartelitoTutorial}.js`, `src/utils/tutorial/{hueco,posicionCartelito}.js`, `src/utils/encabezado.js`, `src/components/ui/{EncabezadoCentrado,ScreenHeader}.js`, `src/components/home/{HeaderHome,TarjetasAvances}.js`, `src/components/menu/{MenuButton,BotonVolver}.js`, `src/screens/aprender/{InicioScreen,CancionScreen}.js`, `src/screens/social/{AgregarAmigo,PerfilPublico,GrupoChat,RankingGrupo}Screen.js`, tests nuevos `tests/utils/tutorial/hueco.test.js` y `tests/utils/encabezado.test.js`, `CLAUDE.md` §4, §5 y §9.
- [x] Tests 512/512 y `npx expo export --platform android` sin errores. Falta probarlo en los celulares (lo prueba el usuario).

## 2026-12-21 · Ajustes tras probar en iPhone: tutorial, lecciones, cambio de perfil y "Tus grupos"
- **Tutorial (iOS)**: lo oscuro era una sola vista gigante (borde de 3000 px redondeado) que iOS no dibuja bien y mueve lento. Ahora son 4 rectángulos lisos alrededor del hueco (`CapaTutorial.js`, `ZonaOscura`), animados con los mismos valores. Además, las mediciones del objetivo son más tempranas (`[0,100,250,500,900]` ms) y el deslizamiento dura 200 ms. Sin probar en iPhone: lo prueba el usuario. Las esquinas de lo oscuro ahora son rectas (el marco amarillo sigue redondeado).
- **Lecciones**: la barra lateral tiene un botón "← Volver" (sale de la clase) junto al del menú; "Paso X de Y" baja a su propia línea (`LeccionSideBar.js`, `LeccionScreen.js`).
- **Cambiar de perfil** (menú lateral y Mi perfil) ahora pregunta "¿Cambiar de perfil?" con Cancelar / Cambiar (`SideMenu.js`, `MiPerfilScreen.js`).
- **Tus grupos** (Inicio) dice debajo del título "Los 3 más recientes" (`GruposRecientes.js`).
- Pendiente: la tipografía de títulos (Georgia en iOS, serif de Android) sigue distinta; unificarla pide sumar un archivo de fuente (paquete nuevo) y está a la espera de OK.

## 2026-12-21 · Tutorial de bienvenida adaptado al Inicio nuevo (rama `inicio-y-perfil`, Fase 2)
- **Ahora arranca en Inicio** (se saca lo "provisorio": Inicio ya no manda a Cursos). Recorrido: XP, racha, campanita, "Seguir aprendiendo", tarjetitas de avances, "Comunidad y amigos" (la columna derecha) y el botón del menú. Adentro del menú, en el orden de la lista: Mi perfil (la cabecera; el texto ahora habla de editar datos, modo zurdo, cuenta y cambio de perfil), Inicio, Cursos, "Mis avances" (se abre solo mientras se explica), Canciones, Afinador, Comunidad y Soporte.
- **Cómo se llega a Cursos** (nueva escena `cursos`): con guitarra, [Seguir] de Inicio lleva al mapa del curso y a "Tu primera clase" (después, igual que antes: afinar); sin guitarra (y en el repaso), [Ver cursos] lleva a la lista, se toca el curso, se explican las clases y sigue la invitación a la clase de muestra.
- **Si algo no aparece, el paso se saltea** (`omitirSiFalta` en el paso y `omitirPaso` en `recorrido.js`): sin curso cargado se saltean "Seguir aprendiendo" y los pasos que llevan a Cursos (con guitarra termina en la tarjeta final). Antes, un paso sin objetivo se mostraba centrado; eso sigue valiendo para los demás.
- **Dónde vive cada cosa**: la bienvenida, "Tocá cualquier cuerda" (y el pedido del micrófono de ese paso), la invitación a la muestra, el cierre automático del menú y el "atrás" que pregunta "¿Salir del tutorial?" pasan de `CursosScreen` a `InicioScreen`; Cursos solo dibuja sus cartelitos. "Ver el tutorial" (Soporte) ahora lleva a Inicio. El encabezado de Cursos ya no tiene objetivos del tutorial (dos pantallas montadas no pueden repetir un id).
- **Micrófono en Inicio al terminar**: sin guitarra, al cerrar la tarjeta final (que queda sobre la clase de muestra) la app vuelve a Inicio y recién ahí pide el permiso. Cursos ya no lo pide (`CursosScreen`). Si se saltea el tutorial a mitad de camino, no se redirige.
- Objetivos nuevos: `tarjetaSeguir`, `botonSeguir`, `botonVerCursos` (`TarjetaSeguirAprendiendo`), `tarjetasAvances` (`TarjetasAvances`), `columnaSocial` (`InicioScreen`) y `menuInicio`, `menuCursos`, `menuAvances` (`SideMenu`).
- Archivos: `utils/tutorial/{pasos,recorrido}.js`, `context/TutorialContext.js` (`omitir`), `components/tutorial/CapaTutorial.js`, `components/home/{HeaderHome,TarjetaSeguirAprendiendo,TarjetasAvances}.js`, `components/menu/SideMenu.js`, `screens/aprender/{InicioScreen,CursosScreen}.js`, `tests/utils/tutorial/{pasos,recorrido}.test.js`, `CLAUDE.md` §4, `PENDIENTES.md`.
- [x] Tests 500/500 y `npx expo export --platform android` sin errores. Falta probarlo en el celular (lo prueba el usuario). La clase de muestra y la parte de afinar no se tocaron.

## 2026-12-21 · Ajustes de Inicio, Mi perfil y menú tras probar en el celular (rama `inicio-y-perfil`, Fase 1)
- **Botón "← Volver"** (con texto, a la derecha del encabezado) en todas las pantallas que se abren desde otra (`ScreenHeader` + `components/menu/BotonVolver.js`, solo si hay pantalla anterior). Las que ya traían su propio "Volver" (Canción, Agregar amigo, Chat de grupo, Invitación de amistad, Perfil público, Ranking del grupo) pasan `conVolver={false}`. En Cursos, la lista tiene ← que vuelve a Inicio (`HeaderHome`, prop `onVolverInicio`).
- **Notificaciones**: sale el título; el aviso de Inicio aparece solo si hay solicitudes (mientras carga o si falla no se muestra: la campanita ya avisa).
- **Menú**: la cabecera dice "Ver mi perfil" y sale el ítem "Mi perfil" de la lista. El paso "Tu perfil" del tutorial ahora ilumina la cabecera (se ubica aparte, porque no se desplaza con la lista).
- **Inicio**: la tarjeta "Seguir aprendiendo" llena la altura de la columna (curso y barra arriba, botones y franja pendiente abajo).
- **Mi perfil**: "Cómo me ven" se reemplaza por "Mis amigos" (abre Solicitudes y amigos) y "Cerrar sesión" pasa a ser un botón rojo, más grande, con la misma confirmación.
- **Inicio con letra más grande**: títulos, nombres de grupo, mensajes, tarjetitas de avances y avisos suben de tamaño, y "Seguir aprendiendo" va centrada, para que no sobre espacio (`components/home/{TarjetaSeguirAprendiendo,TarjetasAvances,GruposRecientes,AvisoNotificaciones,AvisoPendiente}.js`).
- **Grupos al día y puntito de "mensaje nuevo"**: la lista de grupos de Inicio y la de Comunidad → Grupos se actualizan solas cada 15 s mientras están a la vista. Un puntito rosa (y el mensaje en negrita) marca el grupo con un mensaje que todavía no viste. Lo "visto" se guarda en el celular (`gruposVistos:<perfilId>`, no en el backend): el chat anota el último mensaje que muestra, y la primera vez se da por visto lo que ya había. Un mensaje tuyo mandado desde otro dispositivo se ve como nuevo. Archivos nuevos: `utils/social/gruposVistos.js` (+ `tests/utils/social/gruposVistos.test.js`) y `hooks/social/useGruposVistos.js`; cambiados: `useConsultas.js`, `useInicio.js`, `useChatGrupo.js`, `GruposRecientes.js`, `GruposScreen.js`.
- **"Tus grupos" sin grupos**: el mensaje "Todavía no estás en ningún grupo." y el botón "Crear grupo" van centrados y más abajo (`components/home/GruposRecientes.js`).
- **Registro de errores solo en desarrollo** (`api/pedir.js`): cuando falla un pedido al backend, Metro imprime `[pedir] falló` con el método, la ruta y el código. Al alumno se le sigue mostrando el texto de siempre.
- Archivos: `components/ui/ScreenHeader.js`, `components/menu/{BotonVolver (nuevo),SideMenu,SideMenuHeader}.js`, `components/home/{HeaderHome,AvisoNotificaciones,TarjetaSeguirAprendiendo}.js`, `screens/aprender/{InicioScreen,CursosScreen,CancionScreen}.js`, `screens/perfil/MiPerfilScreen.js`, `screens/social/{AgregarAmigo,GrupoChat,InvitacionAmigo,PerfilPublico,RankingGrupo}Screen.js`, `CLAUDE.md`.
- [x] Tests 493/493 y `npx expo export --platform android` sin errores. Falta probarlo en el celular. El error de "Tus grupos" se investiga con el backend (ver `PENDIENTES.md`).

## 2026-12-21 · Pendientes de código: LeccionScreen más chica, carpetas ordenadas y retoques
- **`LeccionScreen.js` de 476 a ~320 líneas**, sin cambiar lo que se ve: el cierre de la lección va a `hooks/leccion/useCierreLeccion.js`, la vista inmersiva (intro, pausa, "atrás" de Android, cartelito de saltear) a `useVistaInmersiva.js`, la ventana de la cejilla a `useVentanaCejilla.js`, y `armarPasos`, `tipoDePractica` e `INSTRUCCION_POR_DEFECTO` a `utils/leccion/pasosLeccion.js` (con `tests/utils/leccion/pasosLeccion.test.js`).
- **Carpetas**: `components/ui/` → `estados/` (EstadoError, EstadoLista, Skeleton, LoadingModal) y `tarjetas/` (ModalTarjeta, PantallaTarjeta, TarjetaVidrio); `components/form/campos/` → `selectores/` (DatePickerField, DropdownField, SelectField, PaisField). Hecho con `git mv`, imports y cabeceras `// Archivo:` actualizados; CLAUDE.md §5 al día.
- **`hooks/microfono/`** → `captura/` (useMicrofono, useMicrofonoConRuido, useRuidoAmbiente, usePantallaEnfocada) y `ejercicios/` (useRiff, useRitmo, useDeteccionPractica, useAfinador, useAfinacionGuiada); `usePedirMicrofono` y `useMicrofonoEnInicio` quedan sueltos. `components/leccion/pasos/` (11) se deja así, como excepción anotada en CLAUDE.md §5 (una sola familia; dividirla pasaría el máximo de dos niveles).
- **"¿Quién va a tocar hoy?"**: si no cargan los perfiles por un problema del servidor, se saca "Cerrar sesión" (queda "Reintentar"). Con sin conexión o sesión vencida el botón sigue.
- `#2b2660` escrito a mano en 8 archivos pasa a `COLORES.tarjeta` (mismo color).
- Configuración: se instaló `expo-system-ui` (por `userInterfaceStyle`) y `eas.json` → `development` ahora es `developmentClient: true`.
- Archivos tocados: los de arriba, `SelectUserScreen.js`, `DiagramaAcorde`, `DatePickerField`, `AvisoPendiente`, `RiffStep`, `CartelRiff`, `MenuPausa`, `ModalTerminando`, `PrimeraCuerdaModal`, `package.json`, `eas.json`, `CLAUDE.md`, `PENDIENTES.md`.
- [x] Tests 493/493 y `npx expo export --platform android` sin errores. Falta probarlo en el celular.

## 2026-12-21 01:15 · Inicio nuevo (resumen), pantalla Cursos y Mi perfil (rama `inicio-y-perfil`)
- **Inicio nuevo** (`Home`): resumen en dos columnas. Izquierda: "Seguir aprendiendo" (curso actual con su barra de avance, [Seguir] abre el mapa de ese curso y [Ver cursos] la lista) con la franja amarilla de la clase pendiente adentro, y tres tarjetitas con un dato (Logros "4 de 12", Progreso "30% hecho", Ranking "Puesto 2") que abren su pantalla. Derecha: aviso de notificaciones (solicitudes de amistad; abre Solicitudes) y los 3 grupos con el mensaje más nuevo (abre el chat; "Ver todos" abre Grupos). Cada bloque tiene su cargando, error con "Reintentar" y vacío: si falla uno, los demás se ven.
- **Cursos**: la pantalla de cursos de siempre, ahora aparte (`HomeScreen.js` → `CursosScreen.js`, route `Cursos`). Terminar un curso, "Continuar con el curso" (Progreso) y los logros llevan ahí.
- **Clase pendiente**: deja de ser un cartelito flotante y pasa a ser una franja dentro de "Seguir aprendiendo".
- **Mi perfil** (route `MiPerfil`): credencial de músico + tarjetas "Tu perfil" (Editar perfil, Cómo me ven) y "Tu cuenta" (Ajustes de cuenta, Cambiar de perfil); "Cerrar sesión" chico abajo, con confirmación. Se abre tocando la cabecera del menú o "Mi perfil". "Configuración del perfil" pasa a llamarse "Editar perfil".
- **Menú**: Inicio (ícono nuevo `casa`), Cursos, Mi perfil, "Mis avances" (Logros, Progreso, Ranking), Canciones, Afinador, Comunidad, Soporte. Sale el acordeón "Perfil".
- **Tutorial, provisorio**: sigue funcionando igual pero sobre Cursos (Inicio lleva ahí si toca mostrarlo; "Ver el tutorial" abre Cursos). El primer pedido del micrófono pasa a Inicio. Falta adaptarlo al Inicio nuevo (etapa 2).
- `avanceDelCurso` pasa de `CourseList` a `utils/leccion/cursos.js` (lo usan la lista y la tarjeta de Inicio).
- Antes de empezar se hizo un commit en `tutorial` con lo que estaba sin commitear (tutorial, Ranking y `PENDIENTES.md`) y se creó la rama `inicio-y-perfil` desde ahí.
- Archivos nuevos: `screens/aprender/InicioScreen.js`, `screens/perfil/MiPerfilScreen.js`, `hooks/useInicio.js`, `utils/inicio.js` (+ `tests/utils/inicio.test.js`), `components/home/{TarjetaSeguirAprendiendo,TarjetasAvances,AvisoNotificaciones,GruposRecientes}.js`, `components/perfil/{TarjetaMusico,TarjetaOpcion}.js`.
- Archivos cambiados: `navigation/AppNavigator.js`, `screens/aprender/CursosScreen.js` (movido), `components/home/{AvisoPendiente,HeaderHome,CourseList}.js`, `components/menu/{SideMenu,SideMenuHeader}.js`, `components/icono/trazos.js`, `screens/aprender/LeccionScreen.js`, `screens/perfil/{ProgresoScreen,EditUserScreen}.js`, `utils/logros.js`, `utils/leccion/cursos.js` (+ test), `CLAUDE.md` §4 y §5, `PENDIENTES.md`.
- [x] Tests 489/489 y `npx expo export --platform android` sin errores. Falta probarlo en el celular (lo prueba el usuario).

## 2026-12-21 · Los pendientes pasan a `PENDIENTES.md` (sin cambios en la app)
- Lo que faltaba hacer o probar estaba repartido en las entradas de este archivo. Ahora está todo junto, sin repetir, en `PENDIENTES.md`, igual que en el backend. Este archivo queda solo para lo que ya se hizo.
- Al juntarlos se sacó lo que ya estaba resuelto: recompilar con NetInfo, "atrás" de Android desde 12 pantallas del menú, iniciar sesión con Google en Android y el ranking en pantallas angostas.
- Archivos: `PENDIENTES.md` (nuevo), `ACTUALIZACIONES.md`, `CLAUDE.md` §12.

## 2026-12-21 · Ranking: el aviso "Todavía no estás en ningún ranking" va en el medio
- Sin rankings, el aviso y el botón "Ir a mis grupos" quedan centrados en la pantalla (antes, pegados arriba). Con rankings, la lista sigue igual.
- Archivo: `screens/social/RankingScreen.js` (`sinRankings`, estilo `centro`).
- [x] `npx expo export --platform android` sin errores.

## 2026-12-21 01:20 · Clase de muestra: arranca recién en "Mirá cómo avanza"
- Antes, las notas de la clase de muestra empezaban a avanzar apenas se tocaba "Empezar", mientras todavía se explicaba el mástil. Ahora la clase espera quieta en la primera nota y arranca recién en el paso "Mirá cómo avanza" (pedido del usuario).
- Archivo: `screens/aprender/ClaseMuestraScreen.js` (`PASOS_ANTES_DE_VER`).
- Se le pidió al chat del backend que `npm start` vigile solo `src` (`--watch-path=src`): se reiniciaba solo por cambios en `node_modules`.
- [x] `npx expo export --platform android` sin errores.

## 2026-12-21 01:10 · Tutorial: solo responde lo iluminado (de verdad), menú opción por opción, pausa y "Terminar"
Cuarta vuelta de comentarios del usuario; esta vez probado en el celular por Claude (con capturas).
- **Toques fuera de lo iluminado:** `collapsable={false}` no alcanzaba. Ahora las vistas que frenan toques también se quedan con el toque (`onStartShouldSetResponder`), y la capa tiene elevación alta (en Android lo que tiene sombra, como las tarjetas y el cajón del menú, recibía el toque antes). Probado: tocar y deslizar otros cursos, el fondo o el menú no hace nada.
- **El menú no se puede desplazar con el dedo** durante el tutorial (`scrollEnabled`), y sus acordeones van cerrados (así las 5 opciones entran sin mover la lista).
- **Recuadro del menú, opción por opción:** el menú calcula dónde queda cada opción (`ubicar`) en vez de medir mientras se mueve, y lo hace en el mismo momento en que cambia el paso: el recuadro va directo y el cartelito no desaparece. Saqué la corrección anterior (`corregir`).
- **"Una vez que lo hice ya no funciona bien":** al reabrir el menú quedaba guardado el desplazamiento de la vez anterior. Ahora se reinicia cada vez que se abre.
- **Sin parpadeo al abrir el menú:** cuando el tutorial pasa de una capa a otra (de Inicio al menú), lo oscuro se queda y se desvanece en 300 ms (`useCortinaDeSalida`).
- **Pausa de la clase de muestra:** al venir de un paso sin oscuro, lo oscuro y el recuadro aparecen juntos (antes se oscurecía todo y el recuadro llegaba después).
- **El último cartelito dice "Terminar"** en vez de "Siguiente".
- Archivos: `components/tutorial/CapaTutorial.js`, `CartelitoTutorial.js`, `components/menu/SideMenu.js`, `utils/tutorial/desplazarLista.js` (+ test).
- [x] Tests 479/479, `npx expo export --platform android` sin errores. En el celular: toques bloqueados, manito, esquinas y menú paso a paso.

## 2026-12-21 00:45 · Tutorial: solo responde lo iluminado, esquinas iguales al marco y menú sin trabas
Tercera vuelta de comentarios del usuario.
- **Se podía tocar lo no iluminado** (por ejemplo otro curso, y se salía del tutorial). Causa: en Android, las vistas transparentes que frenan los toques se "aplanaban" (Android las quita porque no dibujan nada) y el toque llegaba a lo de abajo. Ahora llevan `collapsable={false}`. Del tutorial se sale solo con "Saltear tutorial", terminándolo o confirmando "¿Salir del tutorial?" con el botón atrás.
- **Esquinas:** lo iluminado era un rectángulo y el marco dorado tiene las esquinas redondeadas, así que se veía luz fuera del marco. Ahora lo oscuro tiene las esquinas de adentro redondeadas igual que el marco.
- **Menú lateral sin trabas:** antes el recuadro esperaba a que el menú terminara de entrar, o la lista de bajar, y después se movía. Ahora va directo a donde va a quedar la opción mientras el menú entra o la lista baja (`SideMenu` le pasa a la capa `corregir`, que resta lo que le falta moverse al cajón y a la lista). Al terminar de entrar el menú se vuelve a medir por las dudas. `CapaTutorial` ya no tiene la prop `lista`.
- `desplazamientoParaVer` no baja más allá del final del contenido (con test).
- Archivos: `components/tutorial/CapaTutorial.js`, `components/menu/SideMenu.js`, `utils/tutorial/desplazarLista.js` y su test.
- [x] Tests 479/479 y `npx expo export --platform android` sin errores.

## 2026-12-21 00:20 · Tutorial: lo oscuro se mueve en una pieza, menú que se mueve solo si hace falta y hueco directo después de la pausa
Segunda vuelta de comentarios del usuario.
- **Rendijas claras al moverse:** lo oscuro eran 4 rectángulos animados por separado y, mientras se movían, quedaban franjas sin cubrir un instante. Ahora es una sola vista con un borde enorme (el borde es lo oscuro y el centro, el hueco), así que se mueve en una pieza. Los toques los frenan vistas transparentes quietas.
- **Menú lateral:** antes la lista se centraba en cada paso, aunque la opción ya se viera, y el recuadro la iba persiguiendo a los saltos. Ahora se mueve solo si la opción no se ve entera, y lo justo (`utils/tutorial/desplazarLista.js`, con test). Mientras se mueve, el recuadro espera quieto y después se desliza una sola vez.
- **Después de un paso sin oscuro** (la pausa de la clase de muestra), lo iluminado aparece de una, sin deslizarse desde el paso anterior. Entre los demás pasos se sigue deslizando.
- Archivos: `components/tutorial/CapaTutorial.js`, `components/menu/SideMenu.js`, nuevo `utils/tutorial/desplazarLista.js` y `tests/utils/tutorial/desplazarLista.test.js`.
- [x] Tests 478/478 y `npx expo export --platform android` sin errores.

## 2026-12-21 00:02 · Tutorial: sin parpadeo al avanzar, manito en vez de "Tocá lo iluminado", menú suave y clase de muestra que se ve andar
Comentarios del usuario después de probarlo en el celular.
- **Sin parpadeo:** antes, al tocar "Siguiente", lo oscuro desaparecía un instante mientras se medía lo siguiente. Ahora la pantalla queda siempre oscura y el hueco iluminado **se desliza** (250 ms) de un objetivo al siguiente. Sin un hueco anterior, mientras se mide queda todo oscuro.
- **"Tocá lo iluminado"** (curso, menú, primera clase, "Empezar"): se sigue teniendo que tocar lo iluminado, pero en vez del texto una **manito que late** lo señala (`ManitoTutorial`).
- **Menú lateral:** cuando la opción explicada no entra, la lista **baja suave** (antes saltaba de golpe) y el hueco la sigue.
- **Clase de muestra:** antes el paso 14 ("Pausar") iluminaba toda la pantalla. Ahora, después del mástil, un paso nuevo **"Mirá cómo avanza"** deja ver la clase andando sola, sin nada oscuro y con el cartelito chico abajo a la derecha. Después, "Pausar" (también sin oscuro) explica que se pausa tocando la pantalla: se puede tocar o usar "Siguiente", que abre la pausa. Nuevo tipo de paso `sinOscuro`.
- Archivos: nuevo `components/tutorial/ManitoTutorial.js`; cambiados `components/tutorial/CapaTutorial.js` (hueco animado, modo sin oscuro), `CartelitoTutorial.js`, `components/menu/SideMenu.js`, `screens/aprender/ClaseMuestraScreen.js`, `utils/tutorial/pasos.js`, `recorrido.js` y `posicionCartelito.js` (`posicionEnEsquina`), con sus tests.
- [x] Tests 474/474.

## 2026-12-20 18:25 · Tutorial de bienvenida, fases 2 a 5: menú, primera clase, clase de muestra y CLAUDE.md
El usuario pidió programar todo primero y probar después: estas fases **todavía no se probaron en el celular**.
- **Menú (fase 2):** el paso del botón del menú ahora pide tocarlo. Al abrirse, los cartelitos siguen adentro del menú, en el orden en que aparecen: Perfil (progreso, logros, ranking y configuración, donde está el modo zurdo), Canciones, Afinador, Comunidad y Soporte. Si una opción no entra en pantalla, la lista se desplaza sola. Al terminar esos pasos (o saltear el tutorial ahí) el menú se cierra solo. "Atrás" con el menú abierto pregunta "¿Salir del tutorial?".
- **"Ver el tutorial"** en Soporte (menú lateral, debajo de Preguntas frecuentes): vuelve a hacer el recorrido desde Inicio, sin la pregunta de la guitarra y con la clase de muestra al final (no toca el progreso real).
- **Con guitarra (fase 3):** después del menú se ilumina la primera clase ("Tu primera clase", hay que tocarla). Adentro, un cartelito señala la consigna de la barra lateral; después de la teoría, otros dos señalan las cuerdas y la aguja del afinador. Termina con "¡A afinar!". La tarjeta final ahora se dibuja sobre cualquier pantalla (`FinDelTutorial`, en `App.js`).
- **Consejo de la pausa:** la primera vez que un perfil nuevo entra a una clase con mástil aparece una vez "Para pausar, tocá la pantalla" (mientras está abierto, la clase no escucha). Marca en el celular `consejoPausa:<perfilId>`, puesta al crear el perfil; se borra al cerrarlo o al ver la clase de muestra.
- **Sin guitarra (fase 4):** después del menú, una tarjeta "Así es una clase" lleva a la **clase de muestra** ("Las 6 cuerdas", de la 6 a la 1): intro con "Empezar" (hay que tocarlo), el mástil con las notas que suenan solas, "tocá la pantalla para pausar" (hay que tocarla) y el menú de pausa explicado. Al terminar vuelve a Inicio y recién ahí se pide el permiso del micrófono.
  - **Cambio respecto del plan:** en vez de un "modo muestra" adentro de `LeccionScreen`, es una pantalla aparte (`ClaseMuestraScreen`) que reusa la intro, el mástil y el menú de pausa. Así el código del micrófono, la medición de ruido y el guardado del progreso directamente no están (en `LeccionScreen` el micrófono se abre en varios lugares y un olvido lo prendería), y `LeccionScreen` no crece.
- Si se sale de una clase a mitad del tutorial, al volver a Inicio el tutorial se da por terminado (para que no quede trabado sin cartelitos).
- Nuevos: `screens/aprender/ClaseMuestraScreen.js` (en `AppNavigator`), `components/tutorial/ConsejoPausa.js`, `hooks/tutorial/` (`useTutorial`, movido desde `hooks/`; `useTutorialEnLeccion`, `useConsejoPausa`, `useDeteccionSimulada`), `utils/tutorial/notasSimuladas.js` (con test), `data/claseMuestra.js`. Cambiados: `utils/tutorial/pasos.js` y `recorrido.js` (con tests), `context/TutorialContext.js` (`repasar`), `components/tutorial/CapaTutorial.js` (`lista`, va por encima del menú de pausa) y `BienvenidaTutorial.js` (`InvitacionMuestra`, `FinDelTutorial`), `components/menu/SideMenu.js`, `screens/aprender/HomeScreen.js`, `screens/aprender/LeccionScreen.js` (capa y consejo: +8 líneas), `components/leccion/LeccionSideBar.js`, `pasos/AfinacionStep.js`, `practica/IntroPractica.js` (`sinXp`), `ventanas/MenuPausa.js`, `navigation/AppNavigator.js`, `App.js`.
- CLAUDE.md (fase 5): decisiones del tutorial (§4), carpetas `tutorial/` y `TutorialContext` (§5), momento del permiso del micrófono (§8) y `SERVER_URL` local de cada desarrollador (§10).
- [x] Tests 471/471 y `npx expo export` sin errores.

## 2026-12-20 17:47 · Tutorial de bienvenida, fase 1: bienvenida y recorrido de Inicio
- **Antes:** al crear un perfil, en Inicio aparecían el permiso del micrófono y "Tocá cualquier cuerda para comenzar", y nada más.
- **Ahora:** aparece "¡Bienvenido a Melodika, {nombre}!" con "¿Tenés la guitarra a mano?": **"Sí, la tengo"**, **"No, por ahora no"** o "Saltear el tutorial". Con guitarra, primero va "Tocá cualquier cuerda" (con el permiso del micrófono antes, si falta). Después, la pantalla se oscurece salvo lo que se explica, con un cartelito al lado ("Paso 1 de 6"): XP, racha y campanita (con "Siguiente"), el curso actual (hay que tocarlo), la clase actual en el mapa y el botón del menú. Termina con una tarjeta "¡Listo, ya sabés moverte!". Siempre se puede "Saltear tutorial"; el botón atrás de Android pregunta "¿Salir del tutorial?".
- Se ofrece **una vez a cada perfil nuevo**: al crearlo se guarda una marca en el celular (`tutorialPendiente:<perfilId>`), que se borra al terminar o saltear. Si la app se cierra a mitad, se vuelve a ofrecer. Los perfiles que ya existían no lo ven. La bienvenida espera a que carguen los cursos (sin internet, aparece cuando vuelve).
- **Micrófono:** con un perfil nuevo, el primer pedido del permiso pasa a ser al terminar el tutorial (o antes de la cuerda, si tiene la guitarra). El cartelito de clases pendientes no aparece durante el tutorial.
- Nuevos: `context/TutorialContext.js` (en `App.js`), `hooks/useTutorial.js`, `components/tutorial/` (`BienvenidaTutorial`, `CapaTutorial`, `CartelitoTutorial`, `ObjetivoTutorial`), `utils/tutorial/` (`pasos`, `recorrido`, `posicionCartelito`) con tests en `tests/utils/tutorial/`. Cambiados: `screens/aprender/HomeScreen.js`, `screens/perfil/CreateUserScreen.js` (ya no pasa `bienvenida: true`), `components/home/HeaderHome.js`, `CourseList.js`, `CourseMap.js`, `hooks/microfono/useMicrofonoEnInicio.js`, `components/microfono/PrimeraCuerdaModal.js` (solo comentario).
- [x] Tests 459/459 y `npx expo export` sin errores.
- [x] Probado en el Moto g82 (por wifi, backend local) con dos perfiles nuevos de prueba ("Tuto" y "Tuta"): bienvenida, recorrido sin guitarra completo (cartelitos al lado de XP, racha, campanita, curso, clase y menú; tocar fuera de lo iluminado no hace nada), con guitarra (permiso del micrófono y después "Tocá cualquier cuerda"), cerrar la app a mitad (se vuelve a ofrecer), botón atrás ("¿Salir del tutorial?" → seguir) y "Saltear tutorial" (la marca se borra). Sin probar: sin internet al llegar a Inicio y un link de invitación pendiente.
- `config/api.js`: `SERVER_URL` apunta al backend en la compu por wifi (`http://192.168.1.23:3000/api`, IP de la compu de Federico); por ahora cada desarrollador usa el suyo (pedido del usuario). Las URLs de ngrok quedan comentadas.
- [x] ~~El menú, "Ver el tutorial" en Soporte y la parte de la clase llegan en las fases 2 a 4~~ (ver entrada de arriba).

## 2026-12-20 17:39 · Tutorial de bienvenida: planificado (todavía sin código)
Se planificó con el usuario el tutorial para quien crea un perfil: cartel "¡Bienvenido a Melodika!", pregunta "¿Tenés la guitarra a mano?" y cartelitos que iluminan qué tocar en Inicio, el menú y una clase (con guitarra, "Afiná tu guitarra" real; sin guitarra, una clase de muestra que se toca sola, sin micrófono ni XP). Se guarda en el celular, por perfil nuevo, y se puede volver a ver desde Soporte. Se hace en fases, probando cada una antes de seguir: 1) base e Inicio, 2) menú y "Ver el tutorial", 3) camino con guitarra, 4) clase de muestra, 5) CLAUDE.md.

## 2026-12-20 17:20 · Arreglos que salieron al repasar los contextos
Al repasar el código con el usuario se anotaron detalles y se arreglaron todos. Lo único que se nota en la app es lo de Editar perfil.
- **Dos parches de perfil seguidos ya no se pisan** (`context/AuthContext.js`): `parchearPerfil` parte del perfil más reciente (ref `perfilActual`, que se cambia junto con el estado en `fijarPerfil`/`actualizarPerfil`) y no del último render. `refrescarPerfil` usa el mismo ref para descartar respuestas viejas (reemplaza a `perfilIdActual`).
- **Colores de los avisos desde el tema** (`theme/colores.js`, `components/avisos/Toast.js`, `AlertaModal.js`, `BannerSinConexion.js`): `COLORES.tarjeta` (`#2b2660`, el fondo de tarjetas y ventanas) se suma al tema; el toast usa `COLORES.verde/rosa/lila` (su mapa local pasó a llamarse `COLOR_POR_TIPO`). Se ve igual.
- **La racha, en español** (con `git mv`; se ve igual): `context/StreakContext.js` → `context/RachaContext.js` (`RachaProvider`, `mostrarRacha`), `hooks/useStreak.js` → `hooks/useRacha.js` y `components/perfil/StreakPopup.js` → `components/perfil/AnimacionRacha.js`. El valor del contexto va con `useMemo` y `useRacha` avisa si se usa fuera del proveedor. Imports en `App.js` y `screens/aprender/LeccionScreen.js`; CLAUDE.md §5 y `optimizacion.md` actualizados.
- **Permiso del micrófono** (`context/PermisoMicrofonoContext.js`): el valor va con `useMemo`. El vencimiento de la medición de ruido al pasar a segundo plano salió del permiso a `useVencimientoRuido` (`hooks/microfono/useRuidoAmbiente.js`); el proveedor solo lo engancha. Mismo comportamiento.
- **Editar perfil con React Query** (`screens/perfil/EditUserScreen.js`, `hooks/useConsultas.js`, `services/cuenta/perfilesService.js`): el perfil real (zurdo y privacidad) se pide con `usePerfil` (clave `['perfil', id]`, se pide cada vez que se abre) en vez de un `useEffect` a mano. **Nuevo:** si no se puede leer, aparece el error con "Reintentar" debajo del interruptor de privacidad; el formulario se puede usar igual. Al guardar se invalida `'perfil'`.
- [x] Tests 443/443 y `npx expo export` sin errores.

## 2026-12-20 · Carpetas reorganizadas (sin cambios visibles)
- Se ordenaron carpetas que no cumplían la regla de CLAUDE.md §5. La app hace exactamente lo mismo. Movidos con `git mv`, con imports, cabeceras `// Archivo:` y tests actualizados:
  - `utils/musica/` → `utils/musica/microfono/`: `microfono`, `relojMuestras`, `turnosMicrofono`, `ruidoAmbiente`, `medicionPrevia`, `practicaEscucha` (y sus tests a `tests/utils/musica/microfono/`).
  - `utils/musica/` → `utils/musica/ritmo/`: `riff`, `medidasRiff`, `ritmo` (y sus tests a `tests/utils/musica/ritmo/`).
  - `components/leccion/practica/RevisionCuerdas`, `BotonRevisarCuerdas` y `components/leccion/VentanaNoMeSale` → `components/leccion/cejilla/`.
  - `components/leccion/MenuPausa`, `ModalTerminando`, `AvisoSaltear` → `components/leccion/ventanas/`.
  - `hooks/useFormularioPerfil`, `usePerfiles`, `useReenvioConfirmacion` → `hooks/cuenta/`.
- `tests/utils/musica/ritmo/ritmo.test.js`: ruta a `assets/sonidos/` corregida por la nueva profundidad.
- CLAUDE.md: tabla de carpetas (§5) y ejemplos de rutas actualizados.
- [x] Tests 443/443 y `npx expo export` sin errores.

## 2026-12-20 · "Saltear" en la vista inmersiva: cartelito a los 20 s y menú bloqueado en los cambios
- **Antes:** en las clases con vista inmersiva "Saltear" solo estaba en el menú de pausa, disponible desde el primer segundo; la espera de los cambios (2 min o 5 pasadas falladas) no se aplicaba.
- **Ahora:** el menú de pausa sigue dejando saltear siempre, salvo en las prácticas de cambios mientras no se cumpla la espera (el botón queda deshabilitado y dice cuándo se puede). Cuando ya se puede saltear (20 s, o la regla de los cambios, o enseguida si falla el micrófono) aparece un cartelito chico arriba a la izquierda (al lado del título, que va centrado): "¿Te está costando? Saltear (sin XP)", con ✕ para cerrarlo. En las clases de cejilla no aparece (está "No me sale").
- Archivos: `context/VistaLeccionContext.js` (`informarSalteo`), `hooks/ui/useInformarSalteo.js` y `components/leccion/AvisoSaltear.js` (nuevos), `components/leccion/MenuPausa.js`, `screens/aprender/LeccionScreen.js`, `components/leccion/practica/PracticaConDeteccion.js`, `components/leccion/pasos/RiffStep.js`.
- [x] Tests 443/443 y `npx expo export` sin errores.
- [x] ~~**Después de probar** (pedido del usuario): reorganizar carpetas que no cumplen la regla de CLAUDE.md §5 — `utils/musica/` (15 archivos), `components/leccion/practica/` (10), las ventanas sueltas de `components/leccion/` (`MenuPausa`, `ModalTerminando`, `VentanaNoMeSale`, `AvisoSaltear`) — y achicar `screens/aprender/LeccionScreen.js` (~460 líneas).~~ Carpetas reorganizadas (ver entrada de arriba). Achicar `LeccionScreen.js` pasó a `PENDIENTES.md`.

## 2026-12-20 · Consejos: sin números de traste y conteo de intentos corregido
- **No aparecían los consejos:** un intento fallido solo terminaba con silencio, y casi nadie calla la guitarra entre intento e intento, así que nunca se llegaba a 3. Ahora también empieza un intento nuevo al volver a pulsar (el volumen salta al doble de lo que venía sonando) o, en notas, si suena otra nota (`utils/musica/intentos.js`, con tests).
- **Textos de notas** (decisión del usuario): sin números de traste. "Parece que estás en otro traste." (misma cuerda), "Parece que estás en otro traste y otra cuerda." y "Parece que estás en otra cuerda." (otra cuerda en el mismo traste) (`utils/musica/consejos.js`, con tests). Aparecen al 3er intento fallido.
- [x] Tests 443/443 y `npx expo export` sin errores.

## 2026-12-20 · Consejos tras 3 errores, cambios perfectos, cejilla "¿Te salió?" y clases pendientes
- **Consejos:** en las prácticas de las clases, al fallar 3 veces la misma nota o acorde aparece un consejo según lo que se escuchó (traste equivocado, otra cuerda, nota corrida, cuerda apagada o de más). Los acordes que fallan dicen en qué cuerda está la nota que falta ("Falta La (cuerda 3)"). Archivos: `utils/musica/intentos.js` y `utils/musica/consejos.js` (nuevos, con tests), `cuerdasARevisar` en `utils/musica/acordes.js`, `hooks/microfono/useDeteccionPractica.js` (devuelve `intentosFallidos` y `ultimoFallo`), `components/leccion/practica/EstadoDeteccion.js`.
- **Cambios de acordes:** se aprueban con dos pasadas seguidas sin errores y con cada cambio en 3 s o menos; si no, la pasada vuelve a empezar y se avisa por qué. "Saltear" aparece a los 2 minutos o después de 5 pasadas falladas. Archivos: `utils/leccion/cambios.js` (nuevo, con tests), `components/leccion/practica/PracticaConDeteccion.js`, `AvisoCambios.js` (nuevo).
- **Cejilla:** al terminar una clase con `noMeSale` se pregunta "¿Te salió la cejilla?". "No me salió" y el botón "No me sale" ofrecen "Seguir con la siguiente clase y volver después" o "Seguir intentando". Si un acorde con cejilla falla 3 veces, se ofrece "Revisar cuerda por cuerda", que dice qué cuerda suena apagada y cómo arreglarla. Archivos: `screens/aprender/LeccionScreen.js`, `components/leccion/VentanaNoMeSale.js`, `components/leccion/practica/RevisionCuerdas.js` y `BotonRevisarCuerdas.js` (nuevos), `utils/musica/cejilla.js`.
- **Clases pendientes:** una clase salteada (o de cejilla que no salió) deja pasar al curso siguiente pero queda pendiente: en el mapa se ve en amarillo con un reloj, la tarjeta del curso dice cuántas quedan, y en Inicio aparece cada tanto un cartelito arriba a la derecha ("¿Probamos «…» de nuevo?" / "¿Seguimos con «…»?") con "Vamos" y "Más tarde". Usa las rutas nuevas del backend (`/pendientes`, `/pendientes/:leccionId/posponer`, `motivo: 'noMeSalio'` al completar, `aprobado`/`pendientes`/`cursoAprobado`). Archivos: `config/api.js`, `services/aprender/leccionesService.js`, `hooks/useConsultas.js` (`usePendientes`), `hooks/useAvisoPendiente.js` y `components/home/AvisoPendiente.js` (nuevos), `screens/aprender/HomeScreen.js`, `components/home/CourseMap.js`, `components/home/CourseList.js`, `utils/leccion/cursos.js` y `utils/leccion/cierreLeccion.js` (con tests).
- [x] Tests 442/442 y `npx expo export` sin errores.
- [x] Migración `024_lecciones_pendientes.sql` del backend aplicada en la base (backend en la rama `lecciones-pendientes`, sin deploy).

## 2026-12-20 · La 6ta cuerda arriba y aviso de "keys" repetidas al editar el perfil
- **Cuerdas:** en el mástil de acordes y notas y en el de riffs y canciones, la 6ta (la más gruesa) va arriba y la 1ra abajo, para diestros y zurdos. El modo zurdo sigue espejando todo como antes (guitarra de zurdo). Los acordes del riff ahora van de su cuerda grave (arriba) a la aguda (abajo). Archivos: `components/leccion/mastil/GuitarNeck.js`, `components/leccion/mastil/RiffMastil.js`, `utils/musica/medidasRiff.js` (y su test), comentario de `hooks/useZurdo.js`.
- **Editar perfil:** Expo avisaba "Encountered two children with the same key" porque el desplegable de género tenía dos opciones vacías ("Sin especificar" y "Sin género"). Quedó solo "Sin especificar" (`components/perfil/FormularioPerfil.js`).
- [x] Tests 396/396 y `npx expo export` sin errores.

## 2026-12-17 13:10 · Al volver internet, las pantallas se recargan solas
- **Antes:** si una pantalla fallaba sin conexión, el error quedaba hasta tocar "Reintentar", aunque volviera internet.
- **Causa:** con `networkMode: 'always'`, React Query apaga por su cuenta la recarga al reconectar. Ahora se pide con `refetchOnReconnect: 'always'` (`api/queryClient.js`).
- **"Personas bloqueadas"** se cargaba a mano, sin React Query, y no se enteraba. Pasó a `useBloqueados` (`hooks/useConsultas.js`); al bloquear o desbloquear se actualiza sola (`services/social/moderacionService.js`, `components/moderacion/PerfilesBloqueados.js`).
- [x] Probado en el Moto G82 con modo avión: "¿Quién va a tocar hoy?", Inicio y "Personas bloqueadas" se recuperan sin tocar nada. Desbloquear funciona. Tests 396/396.

## 2026-12-17 12:48 · Primera prueba en un celular Android (solo pruebas, sin cambios en la app)
Moto G82 con Android 13, rama `union-main` de los dos repos, backend local y base real. Versión de desarrollo, manejada por USB. Las cuentas usadas ya se eliminaron. **No se probó nada de música:** queda para una persona con guitarra.

**Anduvo bien**
- [x] Compilar e instalar en Android. Tests de `union-main`: 396/396.
- [x] Registro (frena a menores de 13), aviso de cuenta sin confirmar, confirmar con el correo, iniciar y cerrar sesión.
- [x] **Iniciar sesión con Google**, y eliminar esa cuenta desde la app.
- [x] Crear perfil (con buscador de país) y editarlo (modo zurdo).
- [x] "Atrás" de Android: vuelve a Inicio desde 12 pantallas del menú (faltan Canciones y Afinador), a Mis grupos desde el chat y a los cursos desde los ejercicios.
- [x] Cuenta nueva sin datos: las pantallas vacías se entienden. Teclado: muestra arriba lo que se escribe.
- [x] Campanita, aceptar solicitud, crear grupo y chat. La otra persona se simuló con llamadas al backend, no con un segundo celular.
- [x] Denunciar un mensaje, bloquear y desbloquear. Mensajes de una cuenta eliminada: "Usuario eliminado / Mensaje eliminado".
- [x] Eliminar la cuenta con contraseña (con una equivocada, avisa y no borra).

**Errores encontrados** (los que siguen abiertos están en `PENDIENTES.md`)
- [x] **Al volver internet, las pantallas con error no se recargaban solas.** Corregido y probado el mismo día: ver la entrada de arriba.
- [x] **Eliminar desde la web una cuenta sin confirmar:** llegaba el correo de bienvenida, sin forma de eliminar. Resuelto en el backend: la página de ese correo ahora también ofrece "Eliminar mi cuenta".

**Para compilar Android en Windows:** hacen falta Java 17 y el Android SDK; con Avast, `JAVA_TOOL_OPTIONS=-Djavax.net.ssl.trustStoreType=Windows-ROOT -Djavax.net.ssl.trustStore=NUL`; y por el límite de largo de las rutas, `-DCMAKE_OBJECT_PATH_MAX=200` y un `buildStagingDirectory` corto en `android/app/build.gradle` (se pierde si se regenera `android/`).

## 2026-12-16 18:45 · Guitarra simulada, unión con main y correos (solo pruebas, sin cambios en la app)
Todo desde la PC, en la versión web. **En un celular no se probó nada.**

**Anduvo bien**
- [x] Guitarra con sonido generado por computadora: las 58 lecciones se completan tocando bien. En una muestra de 4 lecciones, tocando mal o sin tocar no avanzan, y con ruido suave de fondo se completan.
- [x] Permiso del micrófono (simulado): aceptar, negar y bloqueado. Afinador (se probaron las primeras cuerdas). Pausar y reanudar una canción.
- [x] Correos reales: confirmar cuenta, reenviar, recuperar contraseña y eliminar la cuenta desde la web. Cada enlace sirve una sola vez. Las páginas se abrieron en el backend local.
- [x] Unión con `main` en una copia aparte: tests 396/396, compila para web y Android, y pasan perfil, grupos, chat, ranking y 5 lecciones. El registro nuevo frena a menores de 13, y el backend unido lo acepta (39 de 40 pruebas contra la base real: solo falla el correo de contacto, por Avast). Quedó en la rama `union-main` de los dos repos.

## 2026-12-16 16:45 · Prueba en el navegador y arreglos
Se probó la app en versión web (Chromium, tamaño de celular apaisado): primero con respuestas simuladas y después **contra el backend y la base reales**, con cuentas de prueba ya borradas y dos navegadores a la vez. Lo tildado en la lista de abajo se probó así; **en un celular todavía no**.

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

## 2026-12-15 22:30 · Punto de corte: pruebas antes de seguir
Se frenó el código nuevo para probar. Ramas: `editar-perfil-y-tests` en la app (ya subida a GitHub, falta unirla a `main`); en el backend, `fotos-storage` (sale de `editar-perfil-y-tests` y suma las fotos en Supabase Storage). Usar solo cuentas de prueba.

**Antes de probar**
- [x] `SUPABASE_SERVICE_KEY` en el `.env` del backend (la clave secreta de Supabase que permite guardar fotos).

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

**Correos**
- [x] Confirmar cuenta y recuperar contraseña (desde la PC, ver 2026-12-16 18:45).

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

## 2026-12-09 · Mensajes de error, vacío y sin conexión (tarjeta de Trello)
- **Errores claros:** ya no aparecen errores técnicos como "Error del servidor (404)" o textos en inglés. Sin conexión o con el servidor caído, la app muestra un texto propio; en los errores de negocio muestra el del backend si es apto. Archivos: `utils/errorUtils.js` (nuevo, con test), `api/pedir.js` y los services de cuenta y lecciones.
- **Reintentar:** cada pantalla con datos muestra el error con "Reintentar" y un texto cuando está vacía. Los vacíos que mentían se corrigieron: CrearGrupo, el ranking del chat, favoritas, Elegir perfil y Progreso.
- **Curso inventado:** se eliminó. Antes aparecía sin conexión y daba XP falsa; ahora se ve un error con "Reintentar".
- **Sin conexión:** se agregó `@react-native-community/netinfo` (con `npx expo install`). Aparece un cartel arriba y, al volver la conexión, las pantallas se recargan solas. Los 4xx ya no se reintentan, así que con el servidor caído la espera baja de ~21 s a ~11 s.
- **Avisos propios:** una ventana de alerta y un cartelito temporal reemplazan a `Alert.alert`, que en web no se veía. Ahora también se avisa cuando una acción sale bien: aceptar una solicitud, salir de un grupo, etc.
- **Expulsión de un grupo y lección repetida:** se detectan con los códigos del backend (`NO_SOS_MIEMBRO`, `LECCION_YA_COMPLETADA`), no por el texto.
- **Archivos nuevos:** `components/avisos/` (EstadoError, EstadoVacio, AlertaModal, Toast, BannerSinConexion), `context/AvisosContext.js`, `hooks/useAvisos.js`, `hooks/useConexion.js`, `utils/errorUtils.test.js`.
- **Archivos cambiados:** `App.js`, `queryClient.js`, `useConsultas.js`, `AuthContext.js`, `mensajesChat.js` y su test, `package.json`, `CLAUDE.md`, las pantallas de `screens/aprender`, `perfil`, `social` y `cuenta`, `components/grupos`, `moderacion`, `leccion/pasos/CancionStep.js`, `form/MensajeForm.js`, `form/campos/AvatarPicker.js` y `useAlternarFavorita.js`.

## 2026-12-07 · Pruebas en iPhone
- Salieron bien: franja del teclado, los dos "Volver", "Agregar amigos", denunciar y bloquear, herencia de admin, mensajes de un perfil eliminado y eliminar una cuenta.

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
- **Necesita el backend con las rutas nuevas y la migración 018** (ya están en su `main`).
- Archivos nuevos: `components/moderacion/`, `services/social/moderacionService.js`, `utils/social/moderacion.js` y su test. Cambiados: `api.js`, `useServicios.js`, `useMensajesGrupo.js`, `MensajeChat.js`, `PanelGrupo.js`, `GrupoChatScreen.js`, `PerfilPublicoScreen.js`, `AjustesCuentaScreen.js`, `package.json`, `CLAUDE.md`.
- [x] Probado en iPhone el 2026-12-07.
- [x] Filtro de contenido ofensivo (ya está en el backend).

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

## 2026-12-07 00:31 · Pruebas con dos celulares

**Con dos celulares y dos cuentas de prueba (A y B), en el mismo grupo**
- [x] A y B se mandan mensajes: llegan solos, sin repetirse, y "Ver mensajes anteriores" trae los viejos.
- [x] B escribe el último mensaje, A deja el chat abierto y B elimina su perfil: en A no aparece "Sin conexión" y puede seguir enviando.
- [x] A sale del chat y vuelve: donde escribió B dice "Usuario eliminado / Mensaje eliminado".
- [x] Si el de B era el último mensaje, la lista de grupos dice "Usuario eliminado: Mensaje eliminado".
- [x] Repetir eliminando la cuenta de B.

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
