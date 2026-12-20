// Archivo: src/context/VistaLeccionContext.js
// Cómo se está viendo la práctica de una clase. Lo arma LeccionScreen y lo leen las prácticas
// (mástil, riff, canciones) sin que haya que pasarlo de componente en componente:
// - inmersivo: sin botones, con el mástil lo más grande posible (el menú de pausa está en LeccionScreen).
// - pausado: el menú de pausa está abierto, así que el micrófono y el riff se frenan.
// - informarSalteo({ disponible, menuBloqueado }): la práctica avisa si ya se puede saltear (a los
//   20 s; en los cambios, a los 2 min o tras 5 pasadas falladas), para el cartelito de arriba a la
//   izquierda, y si el menú de pausa tiene que bloquear "Saltear" (solo en los cambios). null fuera de una clase.
// Fuera de una clase (la sección Canciones, por ejemplo) no hay proveedor y vale el valor de siempre.
import { createContext, useContext } from 'react';

export const VISTA_NORMAL = { inmersivo: false, pausado: false, informarSalteo: null };

export const VistaLeccionContext = createContext(VISTA_NORMAL);

export const useVistaLeccion = () => useContext(VistaLeccionContext);
