// Archivo: src/components/grupos/MensajeChat.js
// Un renglón del chat de un grupo: la burbuja de un mensaje o la tarjeta de invitación al ranking.
import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { SIN_RANKING, SOLICITUD_ENVIADA, horaDe } from '../../utils/social/mensajesChat';
import { COLORES } from '../../theme/colores';

// Con memo: al llegar mensajes nuevos no se redibujan los que ya estaban.
// `ranking` solo hace falta en las invitaciones.
export const MensajeChat = memo(function MensajeChat({ mensaje, ranking, accionRanking, onVerRanking, onAceptarRanking, onAbrirPerfil }) {
  if (mensaje.tipo === 'invitacion_ranking') {
    const quien = mensaje.esMio ? 'Invitaste al grupo' : `${mensaje.remitente?.nombre || 'Alguien'} invitó al grupo`;
    // Solo si el servidor ya contestó: SIN_RANKING también es "todavía no cargó" o "falló la consulta"
    const borrado = ranking !== SIN_RANKING && !ranking.activo;
    return (
      <View style={styles.invitacion}>
        <Text style={styles.invitacionTitulo}>Ranking del grupo</Text>
        <Text style={styles.invitacionTexto}>{quien} a competir por XP.</Text>
        {borrado ? (
          <Text style={styles.invitacionTexto}>Este ranking ya no existe.</Text>
        ) : ranking.unido ? (
          <Button title="Ver ranking" variant="secondary" onPress={onVerRanking} tamano="chico" style={styles.invitacionBoton} />
        ) : ranking.solicitudPendiente ? (
          <Text style={styles.invitacionTexto}>{SOLICITUD_ENVIADA}</Text>
        ) : ranking === SIN_RANKING ? (
          // Todavía no cargó o la consulta falló: sin el dato real no se ofrece "Aceptar"
          <Text style={styles.invitacionTexto}>Todavía no pudimos cargar el ranking.</Text>
        ) : (
          <Button title="Aceptar" onPress={onAceptarRanking} loading={accionRanking} tamano="chico" style={styles.invitacionBoton} />
        )}
      </View>
    );
  }
  const nombre = mensaje.remitente?.nombre || 'Usuario eliminado';
  return (
    <View style={[styles.burbuja, mensaje.esMio ? styles.burbujaMia : styles.burbujaOtro]}>
      {!mensaje.esMio && (
        <TouchableOpacity disabled={!mensaje.remitente} onPress={() => onAbrirPerfil(mensaje.remitente.id)}>
          <Text style={styles.remitente} numberOfLines={1}>{nombre}</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.contenido}>{mensaje.contenido}</Text>
      <Text style={styles.hora}>{horaDe(mensaje.createdAt)}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  burbuja: { maxWidth: '78%', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 6 },
  burbujaMia: { alignSelf: 'flex-end', backgroundColor: 'rgba(178,140,255,0.45)' },
  burbujaOtro: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)' },
  remitente: { color: COLORES.verde, fontSize: 12, fontWeight: 'bold', marginBottom: 2 },
  contenido: { color: '#fff', fontSize: 15, lineHeight: 20 },
  hora: { color: 'rgba(255,255,255,0.6)', fontSize: 10, alignSelf: 'flex-end', marginTop: 2 },
  invitacion: { alignSelf: 'center', width: '78%', borderRadius: 14, padding: 12, marginBottom: 8, backgroundColor: 'rgba(163,251,163,0.12)', borderWidth: 1, borderColor: COLORES.verde, alignItems: 'center' },
  invitacionTitulo: { color: COLORES.verde, fontSize: 15, fontWeight: 'bold' },
  invitacionTexto: { color: '#fff', fontSize: 14, textAlign: 'center', marginVertical: 4 },
  invitacionBoton: { width: 160, marginTop: 6 },
});
