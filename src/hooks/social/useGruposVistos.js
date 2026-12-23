// Archivo: src/hooks/social/useGruposVistos.js
// Qué mensajes de cada grupo ya vio este perfil (para el puntito de "mensaje nuevo"). Se guarda en el celular
// (`gruposVistos:<perfilId>`), no en el backend. El chat anota lo que va viendo y las listas lo leen al enfocarse.
import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lineaBase, marcarVisto } from '../../utils/social/gruposVistos';

const claveDe = (perfilId) => `gruposVistos:${perfilId}`;

async function leer(perfilId) {
  try {
    const guardado = await AsyncStorage.getItem(claveDe(perfilId));
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
}

const guardar = (perfilId, vistos) => AsyncStorage.setItem(claveDe(perfilId), JSON.stringify(vistos)).catch(() => {});

// Lo llama el chat cada vez que muestra mensajes: el último queda como visto
export async function guardarGrupoVisto(perfilId, grupoId, createdAt) {
  if (!perfilId || !grupoId) return;
  const actuales = await leer(perfilId);
  const nuevos = marcarVisto(actuales, grupoId, createdAt);
  if (nuevos !== actuales) await guardar(perfilId, nuevos);
}

// Devuelve el mapa { grupoId: fecha } (undefined mientras se lee del celular). Con `grupos`, la primera vez
// que se carga la lista se da por visto lo que ya había.
export function useGruposVistos(perfilId, grupos) {
  const [vistos, setVistos] = useState(undefined);

  useFocusEffect(
    useCallback(() => {
      let cancelado = false;
      if (!perfilId) return undefined;
      leer(perfilId).then((leidos) => {
        if (!cancelado) setVistos(leidos);
      });
      return () => { cancelado = true; };
    }, [perfilId])
  );

  useEffect(() => {
    if (vistos !== null || !perfilId || !Array.isArray(grupos)) return;
    const base = lineaBase(grupos);
    setVistos(base);
    guardar(perfilId, base);
  }, [vistos, perfilId, grupos]);

  return vistos;
}
