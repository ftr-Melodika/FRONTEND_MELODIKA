// Archivo: src/hooks/useServicios.js
// Puerta de entrada de las pantallas y componentes a los services (pantalla → hook → service → backend).
// Las pantallas no importan los services directamente: piden el que necesitan con uno de estos hooks.
// Los services ya se encargan de invalidar la caché después de cambiar datos (ver api/pedir.js).
// Devuelven siempre el mismo objeto, así que se pueden usar dentro de useCallback/useEffect sin problemas.
import { amistadesService } from '../services/amistadesService';
import { authService } from '../services/authService';
import { cancionesService } from '../services/cancionesService';
import { googleAuthService } from '../services/googleAuthService';
import { gruposService } from '../services/gruposService';
import { leccionesService } from '../services/leccionesService';
import { mensajesService } from '../services/mensajesService';
import { perfilesService } from '../services/perfilesService';
import { rachaService } from '../services/rachaService';
import { rankingsService } from '../services/rankingsService';

export const useServicioAmistades = () => amistadesService;
export const useServicioAuth = () => authService;
export const useServicioCanciones = () => cancionesService;
export const useServicioGoogleAuth = () => googleAuthService;
export const useServicioGrupos = () => gruposService;
export const useServicioLecciones = () => leccionesService;
export const useServicioMensajes = () => mensajesService;
export const useServicioPerfiles = () => perfilesService;
export const useServicioRacha = () => rachaService;
export const useServicioRankings = () => rankingsService;
