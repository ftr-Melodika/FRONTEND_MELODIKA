// Archivo: src/hooks/leccion/useCierreLeccion.js
// Terminar una lección: registra la lección (XP) en el backend, chequea la racha, actualiza el perfil en
// memoria y deja listo el cierre (`fin`). El frontend NO decide si la racha sube: obedece al backend.
import { useContext, useRef, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useRacha } from '../useRacha';
import { useServicioRacha, useServicioLecciones } from '../useServicios';
import { destinoNoMeSale, hayFormaPrevia } from '../../utils/leccion/consignas';
import { AVISO_RACHA_FALLIDA, cierreDeLeccion, estadoAlTerminar as estadoDeLeccionAlTerminar } from '../../utils/leccion/cierreLeccion';
import { MOTIVO_NO_ME_SALIO } from '../../utils/leccion/cursos';

// `alEmpezar` se llama al empezar a guardar (la pantalla cierra la pausa). `cursoYaCompletado`: el curso ya
// estaba aprobado antes de esta lección.
export function useCierreLeccion({ leccion, lecciones, cursoId, cursoYaCompletado, alEmpezar }) {
  const rachaService = useServicioRacha();
  const leccionesService = useServicioLecciones();
  const { perfil, parchearPerfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  const { mostrarRacha } = useRacha();

  const [finishing, setFinishing] = useState(false);
  // Si falló el guardado: { mensaje, opciones } para mostrar el error con "Reintentar" (ver ModalTerminando)
  const [errorGuardado, setErrorGuardado] = useState(null);
  // Opciones de un "terminar" (no un saltear) que no se pudo guardar: en la vista inmersiva, que no
  // tiene botones, deja un "Terminar" para reintentar después de cerrar el error
  const [sinGuardar, setSinGuardar] = useState(null);
  // Candado instantáneo: `finishing` (estado) tarda un render en activarse y dos disparos seguidos lo pasan
  const terminandoRef = useRef(false);
  const [fin, setFin] = useState(null); // { titulo, mensaje, icono, cursoCompletado, atajo } al terminar
  // Cómo quedó esta lección, para pasarle la lista al día a la siguiente (null = no cambió)
  const estadoAlTerminar = useRef(null);

  // Si el alumno salteó la detección (omitida) no suma XP ni sostiene la racha.
  // `noMeSale`: se salteó con el botón "No me sale" (clases con practica.noMeSale), que tiene su propio cierre
  const handleTerminar = async (opciones = {}) => {
    const { omitida = false, noMeSale = false } = opciones;
    if (finishing || terminandoRef.current) return;
    terminandoRef.current = true;
    setErrorGuardado(null);
    alEmpezar?.();
    setFinishing(true);

    let xpGanada = 0;
    let yaCompletada = false;
    let cursoCompletado = false;
    let conPendientes = false;
    let quedoOmitida = omitida;
    const cambiosPerfil = {};
    // "No me sale" lleva a la clase de cambios: hay que saltear las del medio para que el backend la abra
    const atajo = noMeSale ? destinoNoMeSale(leccion, lecciones) : null;

    try {
      if (perfilId) {
        const motivo = omitida && noMeSale ? MOTIVO_NO_ME_SALIO : null;
        const resultado = await leccionesService.completarLeccion(perfilId, cursoId, leccion.id, { omitida, motivo });
        xpGanada = resultado.xpGanada || 0;
        yaCompletada = resultado.yaCompletada;
        // El backend avisa si el curso está aprobado (se desbloquea el siguiente), aunque ya lo estuviera
        // antes de esta lección. Aprobado con clases salteadas: `cursoCompletado` llega en false.
        const aprobado = resultado.cursoAprobado ?? resultado.cursoCompletado;
        cursoCompletado = !!aprobado && !cursoYaCompletado;
        conPendientes = cursoCompletado && resultado.cursoCompletado === false;
        quedoOmitida = resultado.omitida === true;
        // Pidió saltear una lección ya completada: el backend no cambia nada
        if (omitida && resultado.omitida === false && xpGanada === 0) yaCompletada = true;
        // En orden: el backend solo deja completar una clase si la anterior ya está completada
        const salteadas = atajo?.aSaltear.filter((l) => l.id !== leccion.id) ?? [];
        if (salteadas.length) await leccionesService.saltearLecciones(perfilId, cursoId, salteadas.map((l) => l.id));
        if (resultado.xpTotal !== null && resultado.xpTotal !== undefined) {
          cambiosPerfil.xp = Number(resultado.xpTotal);
        }
      }
    } catch (error) {
      terminandoRef.current = false;
      setFinishing(false);
      setErrorGuardado({ mensaje: error.message, opciones });
      if (!omitida) setSinGuardar(opciones);
      return;
    }

    let rachaFallo = false;
    if (perfilId && !omitida) {
      const racha = await rachaService.chequearRacha(perfilId);
      rachaFallo = racha?.error === true;
      if (racha?.exito !== false && racha?.rachaActual !== undefined) {
        cambiosPerfil.racha = racha.rachaActual;
      }
      if (racha?.mostrarAnimacion) {
        mostrarRacha(racha.rachaAnterior, racha.rachaActual);
      }
    }
    if (Object.keys(cambiosPerfil).length > 0) {
      await parchearPerfil(cambiosPerfil);
    }

    setFinishing(false);
    // Si la racha no se pudo actualizar (sin conexión, por ejemplo), se avisa en el cierre
    const avisoRacha = rachaFallo ? AVISO_RACHA_FALLIDA : '';
    estadoAlTerminar.current = estadoDeLeccionAlTerminar({ quedoOmitida, omitida });
    const cierre = cierreDeLeccion({
      quedoOmitida, noMeSale, acordeDestino: atajo?.acorde ?? null, yaCompletada, cursoCompletado, conPendientes, xpGanada, avisoRacha,
      xpLeccion: leccion.xp,
      acordePrevio: hayFormaPrevia(leccion, lecciones) ? leccion.practica.formaAprendida.acorde : null,
    });
    setFin({ ...cierre, atajo });
  };

  return { handleTerminar, finishing, errorGuardado, setErrorGuardado, sinGuardar, setSinGuardar, fin, estadoAlTerminar };
}
