// Archivo: src/context/AuthContext.js
import React, { createContext, useState, useEffect, useRef } from 'react';
import { useAvisos } from '../hooks/useAvisos';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { perfilesService, normalizarPerfil } from '../services/cuenta/perfilesService';
import { limpiarCache } from '../api/queryClient';
import { borrarSesion, cerrarSesionEnServidor, cargarSesion, guardarSesion, refrescarSesion, registrarAlExpirarSesion } from '../api/tokenSesion';

export const AuthContext = createContext();

const TITULO_SESION_CERRADA = 'Tu sesión se cerró';
const MENSAJE_SESION_CERRADA = 'Puede haber vencido o haberse cerrado porque se cambió la contraseña. Iniciá sesión de nuevo.';

export const AuthProvider = ({ children }) => {
  const { mostrarAlerta } = useAvisos();
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userData, setUserData] = useState(null);
  
  // NUEVO: Estado global para manejar el perfil activo
  const [perfil, setPerfil] = useState(null);
  // El perfil activo en este momento, sin esperar al próximo render: lo usan parchearPerfil (dos parches
  // seguidos no se pisan) y refrescarPerfil (para descartar respuestas viejas del servidor).
  // Se cambia siempre junto con el estado, con fijarPerfil o en actualizarPerfil.
  const perfilActual = useRef(null);
  const fijarPerfil = (nuevo) => {
    perfilActual.current = nuevo;
    setPerfil(nuevo);
  };
  // true desde que se cierra la sesión (sola o con "Cerrar sesión") hasta el próximo login (ver cerrarSesionVencida)
  const sesionYaCerrada = useRef(false);

  // Primero cargamos la sesión y el perfil guardado al abrir la app
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const { token, refreshToken } = await cargarSesion();
        const [cuenta, perfilGuardado] = await Promise.all([
          AsyncStorage.getItem('userCuenta'),
          AsyncStorage.getItem('userPerfil'), // Buscamos el perfil
        ]);

        if ((token || refreshToken) && cuenta) {
          // Se entra directo con lo guardado, aunque el token haya vencido: se renueva al primer
          // pedido al backend (o acá abajo, en segundo plano)
          setUserToken(token || 'renovando');
          setUserData(JSON.parse(cuenta));

          if (perfilGuardado) {
            fijarPerfil(normalizarPerfil(JSON.parse(perfilGuardado))); // Restauramos el perfil si existía
          }

          // Token nuevo al abrir la app. Sin internet no pasa nada: la sesión sigue.
          if (refreshToken) {
            refrescarSesion()
              .then((nuevo) => setUserToken(nuevo))
              .catch((error) => {
                if (error.sesionMuerta) cerrarSesionVencida();
              });
          }
        }
      } catch (error) {
        console.log('Error leyendo sesión:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkLogin();
  }, []);

  // refreshToken y expiresAt los devuelve el login del backend: con ellos la sesión no se cierra sola
  // Si no se puede guardar la sesión en el celular, lanza el error para que la pantalla lo muestre
  const login = async (token, cuenta, refreshToken, expiresAt) => {
    setIsLoading(true);
    try {
      // Nada de la cuenta anterior puede quedar en la caché ni en el perfil guardado
      await limpiarCache();
      await AsyncStorage.removeItem('userPerfil');
      await guardarSesion({ token, refreshToken, expiresAt });
      await AsyncStorage.setItem('userCuenta', JSON.stringify(cuenta));

      setUserToken(token);
      setUserData(cuenta);
      sesionYaCerrada.current = false; // Sesión nueva: si vuelve a morir, se vuelve a avisar
      // Al loguear una cuenta nueva, el perfil arranca en null hasta que seleccione uno
      fijarPerfil(null);
    } catch (error) {
      console.log('Error guardando sesión:', error);
      await borrarSesion().catch(() => {}); // Que no quede una sesión a medias
      throw new Error('No pudimos guardar tu sesión en el celular. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  // Cierra la sesión pase lo que pase: si algo falla al borrar lo guardado, igual se sale de la cuenta
  const logout = async () => {
    // Sin sesión no hay nada que avisar: un pedido que falle después de salir no muestra el alert
    sesionYaCerrada.current = true;
    setIsLoading(true);
    // Sin esperar: el aviso al servidor sale con los tokens actuales y no demora el cierre local
    cerrarSesionEnServidor();
    // Cada limpieza va por separado: si una falla, las demás se hacen igual
    const limpiezas = [
      borrarSesion,
      limpiarCache, // Nada de la cuenta anterior puede quedar en la caché de datos
      () => AsyncStorage.removeItem('userCuenta'),
      () => AsyncStorage.removeItem('userPerfil'), // Limpiamos el perfil al salir
    ];
    for (const limpiar of limpiezas) {
      try {
        await limpiar();
      } catch (error) {
        console.log('Error borrando sesión:', error);
      }
    }
    setUserToken(null);
    setUserData(null);
    fijarPerfil(null);
    setIsLoading(false);
  };

  // NUEVO: Función para actualizar el perfil globalmente (ej: al crearlo o seleccionarlo)
  // Devuelve false si no se pudo guardar en el celular (el perfil activo queda como estaba)
  const actualizarPerfil = async (nuevoPerfil) => {
    // El ref cambia antes de esperar al celular: un parche que llegue mientras tanto parte de este perfil
    const anterior = perfilActual.current;
    perfilActual.current = nuevoPerfil;
    try {
      await AsyncStorage.setItem('userPerfil', JSON.stringify(nuevoPerfil));
      setPerfil(nuevoPerfil);
      return true;
    } catch (error) {
      console.log('Error guardando perfil:', error);
      // Si no llegó otro cambio después, el perfil activo vuelve a ser el de antes
      if (perfilActual.current === nuevoPerfil) perfilActual.current = anterior;
      return false;
    }
  };

  // Actualiza solo algunos campos del perfil activo (ej: xp y racha después de una lección).
  // Parte del perfil más reciente (el ref), no del último render: dos parches seguidos no se pisan.
  const parchearPerfil = async (cambios) => {
    const base = perfilActual.current;
    if (!base) return;
    await actualizarPerfil({ ...base, ...cambios });
  };

  // Vuelve a pedir el perfil activo al backend para tener xp/racha al día
  const refrescarPerfil = async () => {
    const idPedido = perfilActual.current?.id;
    if (!idPedido) return null;
    try {
      const perfilNuevo = await perfilesService.obtenerPerfil(idPedido);
      // Si mientras se esperaba se cambió de perfil o se cerró la sesión, la respuesta ya no sirve
      if (perfilActual.current?.id !== idPedido) return null;
      if (perfilNuevo) await actualizarPerfil(perfilNuevo);
      return perfilNuevo;
    } catch (error) {
      console.log('Error refrescando perfil:', error.message);
      return null;
    }
  };

  // Si se borra el perfil que estaba en uso, lo sacamos de la sesión
  const quitarPerfil = async () => {
    await AsyncStorage.removeItem('userPerfil');
    fijarPerfil(null);
  };

  // La sesión murió sin que la persona la cerrara (venció, o se cambió la contraseña y se cerraron
  // todas las sesiones): se avisa con un alert y se vuelve al login. Varios pedidos pueden fallar a
  // la vez (también después del logout): el ref hace que se avise una sola vez hasta el próximo login.
  const cerrarSesionVencida = async () => {
    if (sesionYaCerrada.current) return;
    sesionYaCerrada.current = true;
    mostrarAlerta(TITULO_SESION_CERRADA, MENSAJE_SESION_CERRADA);
    await logout();
  };

  // Si el backend rechaza el refresh token (la sesión murió de verdad), axiosClient llama a esta función
  useEffect(() => {
    registrarAlExpirarSesion(cerrarSesionVencida);
    return () => registrarAlExpirarSesion(null);
  }, []);

  return (
    <AuthContext.Provider value={{ 
        login, 
        logout, 
        actualizarPerfil, // La exponemos para usarla en SelectUser y CreateUser
        parchearPerfil,
        refrescarPerfil,
        quitarPerfil,
        isLoading, 
        userToken, 
        userData,
        perfil // Exponemos el objeto perfil para que lo lea el Home
    }}>
      {children}
    </AuthContext.Provider>
  );
};