// Archivo: src/components/leccion/ventanas/MenuPausa.js
// El menú de pausa de la vista inmersiva: se abre al tocar cualquier parte de la pantalla.
// Reanudar, reiniciar la práctica, volver atrás o saltear la clase sin XP. Tocar afuera de la tarjeta también reanuda.
// Con `salteoBloqueado` (práctica de cambios que todavía no cumplió la espera) "Saltear" no se puede tocar.
import { Pressable, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { COLORES } from '../../../theme/colores';
import { ObjetivoTutorial } from '../../tutorial/ObjetivoTutorial';
import { Text } from '../../ui/Texto';

export function MenuPausa({ onReanudar, onReiniciar, onVolver, onSaltear, saltando, salteoBloqueado = false }) {
  return (
    <Pressable style={styles.fondo} onPress={onReanudar} accessibilityLabel="Cerrar el menú de pausa">
      {/* La tarjeta es un Pressable vacío para que tocarla no cierre el menú. El tutorial la señala en la clase de muestra */}
      <ObjetivoTutorial id="menuPausa" style={styles.marco}>
        <Pressable style={styles.tarjeta} accessible={false}>
          <Text style={styles.titulo}>En pausa</Text>
          <Button title="Reanudar" icono="play" onPress={onReanudar} style={[styles.boton, styles.botonReanudar]} />
          <Button title="Reiniciar" icono="cambiar" variant="secondary" onPress={onReiniciar} style={styles.boton} />
          <Button title="Volver atrás" icono="volver" variant="secondary" onPress={onVolver} style={styles.boton} />
          {onSaltear ? <Button title="Saltear (sin XP)" variant="secondary" onPress={onSaltear} loading={saltando} disabled={salteoBloqueado} style={styles.boton} /> : null}
          {salteoBloqueado ? <Text style={styles.aviso}>{AVISO_SALTEO_BLOQUEADO}</Text> : null}
        </Pressable>
      </ObjetivoTutorial>
    </Pressable>
  );
}

const AVISO_SALTEO_BLOQUEADO = 'Los cambios se pueden saltear después de 2 minutos o de 5 pasadas falladas.';

const styles = StyleSheet.create({
  fondo: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(8,6,28,0.82)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  marco: { width: 320, maxWidth: '90%' },
  tarjeta: { width: '100%', padding: 16, borderRadius: 24, gap: 2, backgroundColor: COLORES.tarjeta, borderWidth: 1.5, borderColor: 'rgba(178,140,255,0.6)' },
  titulo: { color: '#fff', fontSize: 24, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
  boton: { marginVertical: 3 },
  botonReanudar: { backgroundColor: COLORES.violeta },
  aviso: { color: 'rgba(255,255,255,0.75)', fontSize: 12, textAlign: 'center', marginTop: 2 },
});
