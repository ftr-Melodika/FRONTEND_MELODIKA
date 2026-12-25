// Archivo: src/context/AvisosContext.js
// Los avisos de toda la app: la ventana de alerta propia (en lugar de Alert.alert, que en web no se ve),
// el cartelito temporal (toast) y el cartel de "Sin conexión". Va arriba de todo en App.js para que
// cualquier pantalla (y AuthContext) pueda usarlos con useAvisos().
import { createContext, useCallback, useMemo, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { AlertaModal } from '../components/avisos/AlertaModal';
import { Toast } from '../components/avisos/Toast';
import { BannerSinConexion } from '../components/avisos/BannerSinConexion';

export const AvisosContext = createContext(null);

const DURACION_TOAST_MS = 2800;

export function AvisosProvider({ children }) {
  // Las alertas hacen fila: si llegan dos juntas, la segunda aparece al cerrar la primera
  const [alertas, setAlertas] = useState([]);
  const [toast, setToast] = useState(null);
  const temporizador = useRef(null);

  // Misma forma que Alert.alert(titulo, mensaje, botones), para cambiar uno por otro sin reescribir
  const mostrarAlerta = useCallback((titulo, mensaje, botones) => {
    setAlertas((fila) => [...fila, { titulo, mensaje, botones }]);
  }, []);

  const cerrarAlerta = useCallback(() => setAlertas((fila) => fila.slice(1)), []);

  // tipo: 'exito' | 'error' | 'info'
  const mostrarToast = useCallback((texto, tipo = 'exito') => {
    clearTimeout(temporizador.current);
    setToast({ texto, tipo, id: Date.now() });
    temporizador.current = setTimeout(() => setToast(null), DURACION_TOAST_MS);
  }, []);

  const valor = useMemo(() => ({ mostrarAlerta, mostrarToast }), [mostrarAlerta, mostrarToast]);

  return (
    <AvisosContext.Provider value={valor}>
      <View style={styles.contenedor}>
        <BannerSinConexion />
        <View style={styles.contenedor}>{children}</View>
        <Toast toast={toast} />
      </View>
      <AlertaModal alerta={alertas[0]} onCerrar={cerrarAlerta} />
    </AvisosContext.Provider>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
});
