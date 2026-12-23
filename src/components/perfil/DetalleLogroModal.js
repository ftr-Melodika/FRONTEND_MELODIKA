// Archivo: src/components/perfil/DetalleLogroModal.js
// La ventanita que se abre al tocar un logro: qué hay que hacer para desbloquearlo, cuánto falta
// y un botón que lleva a la pantalla donde se consigue. No sabe nada del backend: recibe el logro armado.
import { View, StyleSheet } from 'react-native';
import { ModalTarjeta } from '../ui/tarjetas/ModalTarjeta';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { Button } from '../ui/Button';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const ACENTO_BLOQUEADO = 'rgba(255,255,255,0.35)';

export function DetalleLogroModal({ logro, onCerrar, onIr }) {
  if (!logro) return null;
  const { conseguido } = logro;

  return (
    <ModalTarjeta onCerrar={onCerrar} cerrarAlTocarAfuera style={styles.tarjeta}>
      <Icono
        nombre={conseguido ? logro.icono : 'candado'}
        tamano={56}
        acento={conseguido ? COLORES_ICONO[logro.color] : ACENTO_BLOQUEADO}
      />
      <View style={styles.textos}>
        <Text style={[styles.estado, conseguido && styles.estadoConseguido]}>{conseguido ? '¡Logro desbloqueado!' : 'Logro bloqueado'}</Text>
        <Text style={styles.titulo}>{logro.titulo}</Text>
        <Text style={styles.descripcion}>{logro.descripcion}</Text>

        <Text style={styles.subtitulo}>{conseguido ? 'Lo conseguiste así' : 'Cómo desbloquearlo'}</Text>
        <Text style={styles.como}>{logro.comoDesbloquear}</Text>

        <View style={styles.barraBg}>
          <View style={[styles.barraFill, { width: `${logro.porcentaje}%` }]} />
        </View>
        <Text style={styles.contador}>{logro.actual} / {logro.meta}</Text>

        <View style={styles.botones}>
          <Button title="Cerrar" variant="secondary" onPress={onCerrar} style={styles.boton} />
          {!conseguido && logro.destino && (
            <Button title={logro.destino.texto} iconoDerecha="adelante" onPress={() => onIr(logro.destino.pantalla)} style={styles.boton} />
          )}
        </View>
      </View>
    </ModalTarjeta>
  );
}

const styles = StyleSheet.create({
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: 20, maxWidth: 560, padding: 20 },
  textos: { flex: 1 },
  estadoConseguido: { color: COLORES.verde },
  estado: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  titulo: { color: '#fff', fontSize: 22, fontFamily: FUENTE_TITULO, marginTop: 2 },
  descripcion: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  subtitulo: { color: COLORES.amarillo, fontSize: 13, fontWeight: 'bold', marginTop: 12 },
  como: { color: '#fff', fontSize: 14, lineHeight: 20, marginTop: 4 },
  barraBg: { width: '100%', height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.35)', marginTop: 12, overflow: 'hidden' },
  barraFill: { height: '100%', backgroundColor: COLORES.verde },
  contador: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 },
  botones: { flexDirection: 'row', gap: 10, marginTop: 14 },
  boton: { flex: 1, width: 'auto' },
});
