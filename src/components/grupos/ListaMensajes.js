// Archivo: src/components/grupos/ListaMensajes.js
// Los mensajes del chat, con el botón para ver los anteriores.
import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { MensajeChat } from './MensajeChat';
import { Text } from '../ui/Texto';

export function ListaMensajes({
  mensajes, cargando, hayMasAnteriores, cargandoAnteriores, onCargarAnteriores,
  ranking, accionRanking, onVerRanking, onAceptarRanking, onAbrirPerfil, onModerar,
}) {
  // La lista está invertida para arrancar abajo de todo, como cualquier chat
  const invertidos = useMemo(() => [...mensajes].reverse(), [mensajes]);

  const renderMensaje = useCallback(({ item }) => {
    // El ranking solo lo usan las invitaciones: así un cambio suyo no redibuja las demás burbujas
    const esInvitacion = item.tipo === 'invitacion_ranking';
    return (
      <MensajeChat
        mensaje={item}
        ranking={esInvitacion ? ranking : undefined}
        accionRanking={esInvitacion && accionRanking}
        onVerRanking={onVerRanking}
        onAceptarRanking={onAceptarRanking}
        onAbrirPerfil={onAbrirPerfil}
        onModerar={onModerar}
      />
    );
  }, [ranking, accionRanking, onVerRanking, onAceptarRanking, onAbrirPerfil, onModerar]);

  return (
    <FlatList
      style={styles.lista}
      data={invertidos}
      inverted
      keyExtractor={(m) => String(m.id)}
      renderItem={renderMensaje}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.mensajes}
      ListEmptyComponent={!cargando ? <Text style={styles.vacio}>Todavía no hay mensajes. ¡Saludá al grupo!</Text> : null}
      ListFooterComponent={
        hayMasAnteriores ? (
          <Button title="Ver mensajes anteriores" variant="link" onPress={onCargarAnteriores} disabled={cargandoAnteriores} style={styles.anteriores} />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: { flex: 1 },
  mensajes: { flexGrow: 1, paddingVertical: 6 },
  anteriores: { alignSelf: 'center', marginVertical: 8 },
  vacio: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center', marginTop: 20 },
});
