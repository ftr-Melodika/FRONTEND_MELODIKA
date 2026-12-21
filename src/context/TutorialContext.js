// Archivo: src/context/TutorialContext.js
// El tutorial de bienvenida: si el perfil activo lo tiene pendiente, en qué paso va y qué se ilumina.
// Es global porque lo usan Inicio, el menú lateral (que está en un Modal) y la lección.
//
// Se ofrece a cada perfil nuevo una vez: al crearlo se guarda una marca en el celular, que se borra
// al terminar o saltear el tutorial (si la app se cierra a mitad de camino, se vuelve a ofrecer).
// Los pasos y su orden están en utils/tutorial/.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from './AuthContext';
import { useAvisos } from '../hooks/useAvisos';
import { marcarConsejoPausa } from '../hooks/tutorial/useConsejoPausa';
import { VARIANTES, avanzarRecorrido, iniciarRecorrido, numeroDePaso, omitirPaso, pasoActual, tocaAvanzar } from '../utils/tutorial/recorrido';

export const TutorialContext = createContext(null);

const claveDe = (perfilId) => `tutorialPendiente:${perfilId}`;

// cargando: leyendo la marca del celular · libre: sin tutorial · ofrecido: falta mostrar la bienvenida
// · recorriendo: en un paso del tutorial
export const FASES = { CARGANDO: 'cargando', LIBRE: 'libre', OFRECIDO: 'ofrecido', RECORRIENDO: 'recorriendo' };

const SIN_TUTORIAL = { perfilId: null, fase: FASES.LIBRE, recorrido: null };

// Cómo queda el estado después del paso actual: el siguiente, o el tutorial terminado.
// `terminado` hace que se borre la marca del celular (ver el efecto del proveedor).
function siguienteEstado(e, pasar = avanzarRecorrido) {
  const siguiente = pasar(e.recorrido);
  return siguiente ? { ...e, recorrido: siguiente } : { ...e, fase: FASES.LIBRE, recorrido: null, terminado: true };
}

export function TutorialProvider({ children }) {
  const { perfil } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  const perfilId = perfil?.id ?? null;
  const [estado, setEstado] = useState(SIN_TUTORIAL);
  // Perfiles a los que se les ofreció en esta sesión: por si no se pudo guardar la marca en el celular
  const ofrecidos = useRef(new Set());

  // Lo que se puede iluminar: id → ref del <ObjetivoTutorial>. `versionObjetivos` sube cuando aparece
  // o se mueve uno durante el recorrido, para que la capa lo vuelva a medir.
  const objetivos = useRef(new Map());
  const [versionObjetivos, setVersionObjetivos] = useState(0);
  const recorriendo = useRef(false);

  // Al cambiar de perfil se lee si tiene el tutorial pendiente
  useEffect(() => {
    if (!perfilId) {
      setEstado(SIN_TUTORIAL);
      return undefined;
    }
    let cancelado = false;
    setEstado({ perfilId, fase: FASES.CARGANDO, recorrido: null });
    AsyncStorage.getItem(claveDe(perfilId))
      .catch(() => null)
      .then((marca) => {
        if (cancelado) return;
        const pendiente = !!marca || ofrecidos.current.has(perfilId);
        setEstado((e) => (e.perfilId === perfilId && e.fase === FASES.CARGANDO
          ? { ...e, fase: pendiente ? FASES.OFRECIDO : FASES.LIBRE }
          : e));
      });
    return () => {
      cancelado = true;
    };
  }, [perfilId]);

  // Mientras no se leyó el estado del perfil activo, se considera que está cargando
  const vigente = estado.perfilId === perfilId ? estado : { perfilId, fase: perfilId ? FASES.CARGANDO : FASES.LIBRE, recorrido: null };
  const paso = pasoActual(vigente.recorrido);
  recorriendo.current = vigente.fase === FASES.RECORRIENDO;

  // Al crear un perfil (antes de entrar con él): la próxima vez que llegue a Inicio, se ofrece.
  // También queda pendiente el consejo de la pausa para su primera clase con mástil.
  const ofrecerTutorial = useCallback(async (id) => {
    if (!id) return;
    ofrecidos.current.add(id);
    await Promise.all([AsyncStorage.setItem(claveDe(id), '1').catch(() => {}), marcarConsejoPausa(id)]);
  }, []);

  const terminar = useCallback(() => {
    setEstado((e) => ({ ...e, fase: FASES.LIBRE, recorrido: null, terminado: true }));
  }, []);

  // Terminado o salteado: se borra la marca y no se vuelve a ofrecer
  useEffect(() => {
    if (!estado.terminado || !estado.perfilId) return;
    ofrecidos.current.delete(estado.perfilId);
    AsyncStorage.removeItem(claveDe(estado.perfilId)).catch(() => {});
  }, [estado.terminado, estado.perfilId]);

  const empezar = useCallback((conGuitarra) => {
    const variante = conGuitarra ? VARIANTES.CON_GUITARRA : VARIANTES.SIN_GUITARRA;
    setEstado((e) => ({ ...e, fase: FASES.RECORRIENDO, recorrido: iniciarRecorrido(variante), terminado: false }));
  }, []);

  // "Ver el tutorial" (Soporte, en el menú): el recorrido sin la pregunta de la guitarra
  const repasar = useCallback(() => {
    setEstado((e) => ({ ...e, fase: FASES.RECORRIENDO, recorrido: iniciarRecorrido(VARIANTES.REPASO), terminado: false }));
  }, []);

  const avanzar = useCallback(() => {
    setEstado(siguienteEstado);
  }, []);

  // Lo que el paso iluminaba no apareció (falló la carga, no hay curso): se saltea el paso y lo que dependía de él
  const omitir = useCallback(() => {
    setEstado((e) => siguienteEstado(e, omitirPaso));
  }, []);

  // Lo llaman los botones que el tutorial pide tocar (el curso, el menú…): si es el del paso, avanza
  const tocar = useCallback((objetivoId) => {
    setEstado((e) => (tocaAvanzar(pasoActual(e.recorrido), objetivoId) ? siguienteEstado(e) : e));
  }, []);

  // Botón "atrás" de Android a mitad del tutorial
  const pedirSalir = useCallback(() => {
    mostrarAlerta('¿Salir del tutorial?', 'Podés volver a verlo cuando quieras desde Soporte, en el menú.', [
      { text: 'Seguir con el tutorial', style: 'cancel' },
      { text: 'Salir', onPress: terminar },
    ]);
  }, [mostrarAlerta, terminar]);

  const registrarObjetivo = useCallback((id, ref) => {
    objetivos.current.set(id, ref);
    if (recorriendo.current) setVersionObjetivos((v) => v + 1);
    return () => {
      if (objetivos.current.get(id) === ref) objetivos.current.delete(id);
    };
  }, []);

  // Un objetivo cambió de lugar o de tamaño
  const avisarMovimiento = useCallback(() => {
    if (recorriendo.current) setVersionObjetivos((v) => v + 1);
  }, []);

  const buscarObjetivo = useCallback((id) => objetivos.current.get(id)?.current ?? null, []);

  const valor = useMemo(() => ({
    fase: vigente.fase,
    variante: vigente.recorrido?.variante ?? null,
    paso,
    numero: numeroDePaso(vigente.recorrido),
    versionObjetivos,
    ofrecerTutorial,
    empezar,
    repasar,
    avanzar,
    omitir,
    tocar,
    terminar,
    pedirSalir,
    registrarObjetivo,
    avisarMovimiento,
    buscarObjetivo,
  }), [vigente.fase, vigente.recorrido, paso, versionObjetivos, ofrecerTutorial, empezar, repasar, avanzar, omitir, tocar, terminar, pedirSalir, registrarObjetivo, avisarMovimiento, buscarObjetivo]);

  return <TutorialContext.Provider value={valor}>{children}</TutorialContext.Provider>;
}
