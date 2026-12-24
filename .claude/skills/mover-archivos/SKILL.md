---
name: mover-archivos
description: Receta para mover o renombrar archivos o carpetas en la app de Melodika sin romper nada (git mv, imports, cabecera // Archivo:, tests en package.json, menciones en CLAUDE.md, npm test y npx expo export). Usar al reorganizar carpetas, crear una subcarpeta por la regla de los 3 archivos, o renombrar un módulo.
---

# Mover o renombrar archivos

## 0. Antes de mover
- Cambiar de lugar o de nombre algo existente requiere el visto bueno del usuario (CLAUDE.md §3): mostrar la lista "de → a" y preguntar con AskUserQuestion, salvo que ya lo hayan pedido así.
- Elegir el destino con la regla de subcarpetas (CLAUDE.md §5): 3 o más del mismo tema → subcarpeta; nunca para 1 o 2; máximo dos niveles debajo de la capa; mismos nombres de tema en todas las capas; sin `index.js` que solo reexporte.
- `git status` limpio o, si no, saber qué cambios ya había, para no mezclarlos.

## 1. Mover
- Siempre `git mv origen destino` (conserva el historial). Si el archivo tiene test, mover también su test a la ruta equivalente dentro de `tests/`.

## 2. Arreglar referencias (buscar con Grep, no de memoria)
1. **Imports que apuntan al archivo movido**: buscar el nombre del archivo sin extensión en `src/`, `App.js`, `index.js`, `plugins/` y `scripts/`. Recalcular cada ruta relativa (`../`).
2. **Imports dentro del archivo movido**: sus rutas relativas cambian si cambió de profundidad.
3. **Cabecera** `// Archivo: src/...` en la primera línea del archivo: poner la ruta nueva.
4. **Tests en `tests/`**: sus `import` apuntan a `src/` con rutas relativas; recalcularlas (y las del test hacia otros archivos, como `assets/`).
5. **Menciones en `CLAUDE.md`** (tabla de §5 y ejemplos) y en comentarios de otros archivos que nombren la ruta vieja.
6. Si se movió algo de `assets/` o un plugin: revisar `app.json` y los `require()` de imágenes y sonidos.

## 3. Verificar
- `npm test`: tienen que pasar todos.
- `npx expo export`: compila la app. Si falla con "Unable to resolve module", quedó un import viejo.
- Grep final de la ruta vieja: no tiene que aparecer en ningún lado.

## 4. Cerrar
- Entrada en `MDs/ACTUALIZACIONES.md` ("sin cambios visibles"), con la lista de "de → a".
- Respuesta en dos bloques (CLAUDE.md §1). En simple: "se ordenaron cajones, la app hace lo mismo".
