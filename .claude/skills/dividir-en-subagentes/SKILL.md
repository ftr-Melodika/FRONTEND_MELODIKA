---
name: dividir-en-subagentes
description: Cómo dividir una tarea larga de la app de Melodika entre subagentes (herramienta Agent): cuándo conviene, cómo repartir, qué darle a cada uno y cómo cerrar. Usar cuando una tarea toca muchos archivos, tiene partes independientes, se repite en muchas pantallas o componentes, o exige revisar mucho código.
---

# Dividir una tarea en subagentes

Si una tarea es larga o pesada (toca muchos archivos, tiene partes independientes o exige revisar mucho código), dividirla y delegar las partes en subagentes con la herramienta Agent (o Task). Si es corta o se resuelve en pocos archivos, hacerla directamente: un subagente arranca de cero y tarda más.

## Cuándo usarlos
- Pantallas o funciones nuevas que tocan varias capas a la vez (pantalla, hook, service, `utils` y tests).
- Cambios que se repiten en muchas pantallas o componentes (por ejemplo, un ajuste de estilo en todas las pantallas).
- Revisiones o búsquedas grandes: un subagente revisa `screens/`, otro `components/`, otro `utils/`.
- Si la tarea también necesita cambios en el backend, un subagente se encarga de definir qué tiene que pedir el frontend y el principal avisa qué falta del lado del backend.

## Cómo dividir
- Antes de lanzar nada, armar un plan corto con las partes y quién hace cada una, y contarlo en lenguaje simple (CLAUDE.md §1).
- Lanzar en paralelo las partes que no dependen entre sí (en el mismo mensaje). Las que dependen de otra van después.
- Nunca dos subagentes editando el mismo archivo a la vez: repartir por archivo o por carpeta.
- Para buscar o entender código sin editar, usar el subagente `Explore`. Para diseñar un cambio grande antes de tocar código, `Plan`.

## Qué darle a cada subagente
El subagente no ve la conversación. Su pedido tiene que traer todo: qué hacer, qué archivos tocar y cuáles no, las reglas del CLAUDE.md que aplican (copiadas, no solo nombradas) y qué tiene que devolver (un resumen de los cambios y cómo probarlos). Si la parte coincide con otra skill del repo (`pantalla-con-datos`, `mover-archivos`), decirle que la siga.

## Al terminar
El agente principal es el responsable del resultado: revisa lo que hizo cada subagente, verifica que las partes encajen (y corre `npm test` si se tocó `utils`) y responde con el formato del CLAUDE.md §1, contando cómo se dividió el trabajo. La entrada en `MDs/ACTUALIZACIONES.md` la escribe el principal, una sola por tarea.
