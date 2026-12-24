---
name: pantalla-con-datos
description: Receta para que una pantalla de Melodika lea o cambie datos del backend (endpoint en api.js → service → hook de useConsultas → pantalla con cargando/error/vacío → invalidar caché). Usar al crear una pantalla o función nueva que pide datos, al agregar una llamada nueva al backend, o al conectar una pantalla existente con un endpoint.
---

# Pantalla con datos del backend

Camino fijo: **pantalla → hook → service → `axiosClient` → backend** (CLAUDE.md §6). Seguir los pasos en orden.

## 0. Antes de escribir
- Es algo nuevo: confirmar con AskUserQuestion qué se va a crear (pantalla, componente, hook), salvo que ya lo hayan pedido explícitamente.
- Si no está claro qué devuelve el endpoint (ruta, campos, errores con `codigo`), preguntarle al chat de BACKEND_MELODIKA (CLAUDE.md §3), sin pedir permiso. Si el endpoint no existe, preguntarle al usuario antes, con la ruta, los campos y la respuesta que necesitaría el frontend.
- Buscar si ya hay un service, un hook o un componente que sirva (`src/services/`, `src/hooks/useConsultas.js`, `src/components/`).

## 1. URL en `src/config/api.js`
- Agregarla solo en `ENDPOINTS`, como función si lleva ids: `grupo: (perfilId, grupoId) => \`${BASE_URL}/perfiles/${perfilId}/grupos/${grupoId}\``.
- Textos libres en la URL van con `encodeURIComponent`. Nunca una URL suelta en una pantalla o service.

## 2. Service en `src/services/<tema>/xxxService.js`
- Patrón de `src/services/social/gruposService.js`, con `pedir` y `modificar` de `src/api/pedir.js`:
  - leer: `obtener: (perfilId, id) => pedir(() => axiosClient.get(ENDPOINTS.x(perfilId, id)))`
  - cambiar: `crear: (perfilId, datos) => modificar(() => axiosClient.post(ENDPOINTS.x(perfilId), datos), 'claveA', 'claveB')`
- `modificar` invalida las claves de caché que se le pasan: anotar **todas** las que muestran ese dato (listas, detalle, rankings…), o la pantalla mostrará datos viejos.
- Comentar en una línea la forma de `datos` o `params`, como en `gruposService`.
- No manejar tokens ni armar errores a mano: `pedir` ya usa `crearErrorApp`.

## 3. Hook en `src/hooks/useConsultas.js` (solo para leer)
- `useQuery` con clave `['nombreDelDato', perfilId, ...otrosIds]` y `enabled: !!id` si depende de un id.
- Solo si es liviano y cambia poco, agregar la clave a `CLAVES_PERSISTIDAS` en `src/api/queryClient.js` (nunca fotos en base64).
- Si el archivo pasa de ~300 líneas, avisar y proponer dividirlo.

## 4. Pantalla en `src/screens/<tema>/XxxScreen.js`
- Solo arma la vista. La lógica con estado va en un hook y la lógica pura en `src/utils/` (con su test).
- Tres estados, siempre (ver `src/screens/aprender/CancionesScreen.js`):
  - cargando: `consulta.isPending`
  - error: `mensajeError(consulta)` → `<EstadoError mensaje onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />`
  - vacío: `<EstadoVacio mensaje="..." />`. Nunca mostrar un error como si fuera un vacío, ni datos inventados.
  - datos viejos con error: `datosDesactualizados(consulta)` + `TEXTO_DATOS_DESACTUALIZADOS`.
- `useActualizarAlEnfocar(consulta)` si al volver a la pantalla tiene que refrescarse.
- Acciones: `mostrarToast` si salen bien, `mostrarAlerta` (de `useAvisos()`) para confirmar o avisar un error. Nunca `Alert.alert`. Decidir según `error.codigo` o `error.status`, nunca según el texto.
- Diseño apaisado, colores existentes, `FUENTE_TITULO`, textos con voseo, `InputField`/`CampoTexto` para campos, `accessibilityLabel` en botones con ícono (CLAUDE.md §9 y §13).
- Si es una pantalla nueva: registrarla en `src/navigation/AppNavigator.js`.

## 5. Cerrar
- `npm test` si se tocó `src/utils/` (el test va en `tests/`, en la misma ruta que el archivo de `utils`).
- Si el cambio afecta al backend (campo nuevo que se manda, ruta nueva que se usa), avisarle al chat del backend.
- Entrada en `MDs/ACTUALIZACIONES.md` y respuesta en dos bloques (CLAUDE.md §1), diciendo en qué pantalla probar y qué tocar: con datos, sin datos, con el backend apagado y sin internet.
