// Archivo: src/hooks/social/useChatGrupo.js
// El chat de un grupo: el detalle, los mensajes (carga, nuevos, anteriores y envío) y si te sacaron.
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { invalidar } from '../../api/queryClient';
import { combinar, hayInvitacionARanking, traerPosteriores, unirOrdenado } from '../../utils/social/mensajesChat';
import { esExpulsionDeGrupo } from '../../utils/codigosError';
import { useServicioGrupos } from '../useServicios';
import { useGrupoAlDia } from './useGrupoAlDia';
import { useConsultaPeriodica } from '../useConsultaPeriodica';

const INTERVALO_MENSAJES_MS = 5000;

// - pausarDetalle: mientras se edita el grupo no se pisa el detalle.
// - onInvitacionNueva(): llegó una invitación al ranking (lo guardado del ranking quedó viejo).
export function useChatGrupo(miId, grupoId, { pausarDetalle, onInvitacionNueva }) {
  const gruposService = useServicioGrupos();
  const [grupo, setGrupo] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [hayMasAnteriores, setHayMasAnteriores] = useState(false);
  const [cargandoAnteriores, setCargandoAnteriores] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorAccion, setErrorAccion] = useState(null);
  const [sinConexion, setSinConexion] = useState(false);
  const [expulsado, setExpulsado] = useState(false);
  const [intento, setIntento] = useState(0);

  // El último mensaje que TRAJO EL SERVIDOR: desde ahí se pide "lo que vino después".
  // Un mensaje que acabo de enviar no mueve este marcador: si otra persona escribió justo antes que yo y todavía
  // no lo habíamos descargado, quedaría atrás del marcador y nunca aparecería.
  const ultimoIdRef = useRef(null);

  // Lo guardado todavía lo incluye en el grupo y en su ranking: se vuelve a pedir
  const marcarExpulsado = useCallback(() => {
    setExpulsado(true);
    invalidar('misGrupos', 'rankings', 'rankingGrupo');
  }, []);

  // Sin marcador, los últimos mensajes; con marcador, todo lo posterior (aunque sean varias páginas)
  const traerNuevos = useCallback(async () => {
    const marcador = ultimoIdRef.current;
    if (!marcador) {
      const pagina = await gruposService.mensajes(miId, grupoId);
      return { lista: pagina.mensajes, hayMas: pagina.hayMasAnteriores, primeraPagina: true };
    }
    const pedirPagina = async (params) => (await gruposService.mensajes(miId, grupoId, params)).mensajes;
    return { lista: await traerPosteriores(pedirPagina, marcador), primeraPagina: false };
  }, [gruposService, miId, grupoId]);

  const sumarDelServidor = useCallback(({ lista, hayMas, primeraPagina }) => {
    if (primeraPagina) setHayMasAnteriores(hayMas);
    if (lista.length === 0) return;
    ultimoIdRef.current = lista[lista.length - 1].id;
    setMensajes((actuales) => unirOrdenado(actuales, lista));
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelado = false;
      (async () => {
        setError(null);
        try {
          const [detalle, nuevos] = await Promise.all([gruposService.obtener(miId, grupoId), traerNuevos()]);
          if (cancelado) return;
          setGrupo(detalle);
          setSinConexion(false);
          sumarDelServidor(nuevos);
          if (!nuevos.primeraPagina && hayInvitacionARanking(nuevos.lista)) onInvitacionNueva();
        } catch (e) {
          if (cancelado) return;
          if (esExpulsionDeGrupo(e)) marcarExpulsado();
          else setError(e.message);
        } finally {
          if (!cancelado) setLoading(false);
        }
      })();
      return () => { cancelado = true; };
    }, [gruposService, miId, grupoId, traerNuevos, sumarDelServidor, marcarExpulsado, onInvitacionNueva, intento])
  );

  const reintentar = () => {
    setLoading(true);
    setIntento((n) => n + 1);
  };

  // Los mensajes nuevos se consultan recién con el grupo cargado, y nunca si ya no sos miembro
  const consultando = !!grupo && !expulsado;
  useConsultaPeriodica(consultando, INTERVALO_MENSAJES_MS, async (vigente) => {
    try {
      const nuevos = await traerNuevos();
      if (!vigente()) return;
      setSinConexion(false);
      setError(null); // Si al volver al chat había fallado la carga, ya hay conexión de nuevo
      sumarDelServidor(nuevos);
      // Sin esto una invitación nueva diría "Este ranking ya no existe" y no se podría aceptar
      if (hayInvitacionARanking(nuevos.lista)) onInvitacionNueva();
    } catch (e) {
      if (!vigente()) return;
      if (esExpulsionDeGrupo(e)) marcarExpulsado();
      else setSinConexion(true);
    }
  });

  const refrescarGrupo = useGrupoAlDia({
    activo: consultando,
    pausado: pausarDetalle,
    pedir: () => gruposService.obtener(miId, grupoId),
    onDetalle: setGrupo,
    // Un corte de conexión ya lo avisa la consulta de mensajes
    onError: (e) => { if (esExpulsionDeGrupo(e)) marcarExpulsado(); },
  });

  // Pide ya lo nuevo, sin esperar a la próxima consulta
  const ponerseAlDia = useCallback(async () => sumarDelServidor(await traerNuevos()), [traerNuevos, sumarDelServidor]);

  const cargarAnteriores = async () => {
    if (cargandoAnteriores || mensajes.length === 0) return;
    setCargandoAnteriores(true);
    try {
      const pagina = await gruposService.mensajes(miId, grupoId, { antes: mensajes[0].id });
      setMensajes((actuales) => combinar(pagina.mensajes, actuales));
      setHayMasAnteriores(pagina.hayMasAnteriores);
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setCargandoAnteriores(false);
    }
  };

  // Devuelve true si se envió
  const enviar = async (contenido) => {
    setErrorAccion(null);
    try {
      const mensaje = await gruposService.enviarMensaje(miId, grupoId, contenido);
      setMensajes((actuales) => unirOrdenado(actuales, [mensaje])); // No mueve el marcador (ver ultimoIdRef)
      return true;
    } catch (e) {
      setErrorAccion(e.message);
      if (esExpulsionDeGrupo(e)) marcarExpulsado();
      // Puede que un admin haya cerrado el chat para el resto
      else if (e.status === 403) refrescarGrupo();
      return false;
    }
  };

  return {
    grupo, setGrupo, mensajes, hayMasAnteriores, cargandoAnteriores, loading, error, errorAccion, setErrorAccion,
    sinConexion, expulsado, reintentar, ponerseAlDia, cargarAnteriores, enviar,
  };
}
