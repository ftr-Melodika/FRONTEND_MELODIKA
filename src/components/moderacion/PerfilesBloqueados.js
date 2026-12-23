// Archivo: src/components/moderacion/PerfilesBloqueados.js
// La lista de personas bloqueadas por la cuenta, con la opción de desbloquear.
import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { EstadoError } from '../ui/estados/EstadoError';
import { EstadoVacio } from '../ui/estados/EstadoLista';
import { useServicioModeracion } from '../../hooks/useServicios';
import { mensajeError, quitarDeBloqueados, useBloqueados } from '../../hooks/useConsultas';
import { useAvisos } from '../../hooks/useAvisos';
import { nombreDeBloqueado } from '../../utils/social/moderacion';
import { Text } from '../ui/Texto';

export function PerfilesBloqueados({ miId }) {
  const moderacionService = useServicioModeracion();
  const { mostrarToast } = useAvisos();
  const consulta = useBloqueados(miId);
  const bloqueados = consulta.data;
  const error = mensajeError(consulta);
  const [quitando, setQuitando] = useState(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);

  const desbloquear = async (persona) => {
    setQuitando(persona.id);
    try {
      await moderacionService.desbloquear(miId, persona.id);
      quitarDeBloqueados(miId, persona.id);
      mostrarToast(`Desbloqueaste a ${nombreDeBloqueado(persona)}`);
    } catch (e) {
      mostrarToast(e.message, 'error');
    } finally {
      if (montado.current) setQuitando(null);
    }
  };

  return (
    <View>
      {!!error && <EstadoError mensaje={error} onReintentar={consulta.refetch} reintentando={consulta.isFetching} />}
      {!error && !bloqueados && <Text style={styles.texto}>Cargando...</Text>}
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
