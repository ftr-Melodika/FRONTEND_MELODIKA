// Archivo: src/components/moderacion/PerfilesBloqueados.js
// La lista de personas bloqueadas por la cuenta, con la opción de desbloquear.
import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { EstadoError } from '../ui/EstadoError';
import { EstadoVacio } from '../ui/EstadoLista';
import { useServicioModeracion } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { nombreDeBloqueado } from '../../utils/social/moderacion';

export function PerfilesBloqueados({ miId }) {
  const moderacionService = useServicioModeracion();
  const { mostrarToast } = useAvisos();
  // null mientras carga
  const [bloqueados, setBloqueados] = useState(null);
  // Solo el error de cargar la lista: es el único que tiene "Reintentar"
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [quitando, setQuitando] = useState(null);
  const montado = useRef(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const lista = await moderacionService.bloqueados(miId);
      if (montado.current) { setBloqueados(lista); setError(null); }
    } catch (e) {
      if (montado.current) setError(e.message);
    } finally {
      if (montado.current) setCargando(false);
    }
  }, [moderacionService, miId]);

  useEffect(() => {
    montado.current = true;
    cargar();
    return () => { montado.current = false; };
  }, [cargar]);

  const desbloquear = async (persona) => {
    setQuitando(persona.id);
    try {
      await moderacionService.desbloquear(miId, persona.id);
      if (montado.current) setBloqueados((actuales) => actuales.filter((p) => p.id !== persona.id));
      mostrarToast(`Desbloqueaste a ${nombreDeBloqueado(persona)}`);
    } catch (e) {
      mostrarToast(e.message, 'error');
    } finally {
      if (montado.current) setQuitando(null);
    }
  };

  return (
    <View>
      {!!error && bloqueados === null && <EstadoError mensaje={error} onReintentar={cargar} reintentando={cargando} />}
      {!error && bloqueados === null && <Text style={styles.texto}>Cargando...</Text>}
      {bloqueados?.length === 0 && <EstadoVacio texto="No bloqueaste a nadie." />}
      {bloqueados?.map((persona) => (
        <View key={persona.id} style={styles.fila}>
          <Text style={styles.nombre} numberOfLines={1}>{nombreDeBloqueado(persona)}</Text>
          <Button
            title="Desbloquear"
            variant="secondary"
            onPress={() => desbloquear(persona)}
            loading={quitando === persona.id}
            disabled={quitando !== null}
            style={styles.boton}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  texto: { color: 'rgba(255,255,255,0.75)', fontSize: 13, textAlign: 'center', marginVertical: 6 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  nombre: { flex: 1, color: '#fff', fontSize: 14 },
  boton: { width: 'auto', minHeight: 40, paddingVertical: 6, paddingHorizontal: 12, marginVertical: 0 },
});
