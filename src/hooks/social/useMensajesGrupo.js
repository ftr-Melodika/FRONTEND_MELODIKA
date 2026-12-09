// Archivo: src/hooks/social/useMensajesGrupo.js
// Los mensajes del chat de un grupo: la lista, la consulta periódica, los anteriores y el envío.
// La pantalla decide cuándo cargar (al volver a la vista) y qué hacer con los errores.
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useServicioGrupos } from '../useServicios';
import { combinar, esExpulsion, avisoFallaConsulta } from '../../utils/social/mensajesChat';
import { quitarMensajesDe } from '../../utils/social/moderacion';

const INTERVALO_MS = 5000;

// - activo: hay un grupo cargado del que se es miembro.
// - onExpulsion / onInvitacionRanking: tienen que ser estables (useCallback).
export function useMensajesGrupo({ miId, grupoId, activo, onExpulsion, onInvitacionRanking }) {
  const gruposService = useServicioGrupos();
  const [mensajes, setMensajes] = useState([]);
  const [hayMasAnteriores, setHayMasAnteriores] = useState(false);
  const [cargandoAnteriores, setCargandoAnteriores] = useState(false);
  // Texto del aviso cuando falla la consulta periódica (null si anda bien)
  const [avisoConsulta, setAvisoConsulta] = useState(null);

  // La consulta periódica pide "lo que vino después" del último mensaje que TRAJO EL SERVIDOR, sin reiniciar el intervalo.
  // Un mensaje que acabo de enviar no mueve este marcador: si otra persona escribió justo antes que yo y todavía
  // no lo habíamos descargado, quedaría atrás del marcador y nunca aparecería.
  const ultimoIdRef = useRef(null);
  // Sube cada vez que se reemplaza la lista: lo que se había pedido antes ya no se agrega
  const versionRef = useRef(0);

  const pedirUltimos = useCallback(() => gruposService.mensajes(miId, grupoId), [miId, grupoId]);

  const reemplazar = useCallback(({ mensajes: ultimos, hayMasAnteriores: hayMas }) => {
    versionRef.current += 1;
    ultimoIdRef.current = ultimos.length > 0 ? ultimos[ultimos.length - 1].id : null;
    setMensajes(ultimos);
    setHayMasAnteriores(hayMas);
    setAvisoConsulta(null);
  }, []);

  // Al bloquear a alguien: sus mensajes se van ya, y lo que se había pedido antes se descarta
  const quitarDe = useCallback((perfilId) => {
    versionRef.current += 1;
    setMensajes((actuales) => quitarMensajesDe(actuales, perfilId));
  }, []);

  // Devuelve lo que se agregó (vacío si mientras tanto se reemplazó la lista)
  const traerNuevos = useCallback(async () => {
    const version = versionRef.current;
    const params = ultimoIdRef.current ? { despues: ultimoIdRef.current } : undefined;
    const { mensajes: nuevos } = await gruposService.mensajes(miId, grupoId, params);
    if (version !== versionRef.current || nuevos.length === 0) return [];
    ultimoIdRef.current = nuevos[nuevos.length - 1].id;
    setMensajes((actuales) => combinar(actuales, nuevos));
    return nuevos;
  }, [miId, grupoId]);

  useFocusEffect(
    useCallback(() => {
      if (!activo) return undefined;
      let cancelado = false;
      const consultar = async () => {
        try {
          const nuevos = await traerNuevos();
          if (cancelado) return;
          setAvisoConsulta(null);
          if (nuevos.some((m) => m.tipo === 'invitacion_ranking')) onInvitacionRanking();
        } catch (e) {
          if (cancelado) return;
          if (esExpulsion(e)) onExpulsion();
          else setAvisoConsulta(avisoFallaConsulta(e));
        }
      };
      const intervalo = setInterval(consultar, INTERVALO_MS);
      return () => {
        cancelado = true;
        clearInterval(intervalo);
      };
    }, [activo, traerNuevos, onExpulsion, onInvitacionRanking])
  );

  const cargarAnteriores = async () => {
    if (cargandoAnteriores || mensajes.length === 0) return;
    const version = versionRef.current;
    setCargandoAnteriores(true);
    try {
      const pagina = await gruposService.mensajes(miId, grupoId, { antes: mensajes[0].id });
      if (version !== versionRef.current) return;
      setMensajes((actuales) => combinar(pagina.mensajes, actuales));
      setHayMasAnteriores(pagina.hayMasAnteriores);
    } finally {
      setCargandoAnteriores(false);
    }
  };

  const enviarMensaje = async (contenido) => {
    const mensaje = await gruposService.enviarMensaje(miId, grupoId, contenido);
    setMensajes((actuales) => combinar(actuales, [mensaje])); // No mueve el marcador (ver ultimoIdRef)
  };

  return {
    mensajes, hayMasAnteriores, cargandoAnteriores, avisoConsulta,
    pedirUltimos, reemplazar, quitarDe, traerNuevos, cargarAnteriores, enviarMensaje,
  };
}
