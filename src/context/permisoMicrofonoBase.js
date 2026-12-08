// Archivo: src/context/permisoMicrofonoBase.js
// El contexto del permiso del micrófono, separado de su proveedor (PermisoMicrofonoContext): así
// los hooks que lo leen no importan la ventana del permiso, que a su vez usa esos hooks.
import { createContext, useContext } from 'react';

export const PermisoMicrofonoContext = createContext(null);

export function usePermisoMicrofonoGlobal() {
  return useContext(PermisoMicrofonoContext);
}
