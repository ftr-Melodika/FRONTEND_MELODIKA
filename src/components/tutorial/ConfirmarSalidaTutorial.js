// Archivo: src/components/tutorial/ConfirmarSalidaTutorial.js
// La pregunta "¿Salir del tutorial?" con [Seguir con el tutorial] y [Salir]. No es una ventana aparte: va adentro
// de lo que esté a la vista (el cartelito, la invitación a la clase de muestra, "Tocá cualquier cuerda"), porque
// en iPhone una ventana nueva no aparece encima del menú lateral ni de otra tarjeta. La pide `pedirSalir` del
// tutorial (ver TutorialContext).
import { StyleSheet, View } from 'react-native';
import { Button } from '../ui/Button';
import { Text } from '../ui/Texto';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useTutorial } from '../../hooks/tutorial/useTutorial';

export const TITULO_SALIR = '¿Salir del tutorial?';
export const TEXTO_SALIR = 'Podés volver a verlo cuando quieras desde Soporte, en el menú.';

// `centrado`: para las tarjetas (texto y botones centrados); en el cartelito va alineado a la izquierda.
// `compacto`: el cartelito angosto (ver CartelitoTutorial): letra más chica y un botón debajo del otro
export function ConfirmarSalidaTutorial({ centrado = false, compacto = false }) {
  const { seguirTutorial, confirmarSalida } = useTutorial();
  return (
    <View style={styles.contenedor} accessibilityLiveRegion="polite">
      <Text style={[styles.titulo, centrado && styles.centrado, compacto && styles.tituloCompacto]}>{TITULO_SALIR}</Text>
      <Text style={[styles.texto, centrado && styles.centrado, compacto && styles.textoCompacto]}>{TEXTO_SALIR}</Text>
      <View style={[styles.botones, compacto && styles.botonesCompactos]}>
        <Button title="Seguir con el tutorial" variant="secondary" tamano="chico" onPress={seguirTutorial} style={styles.boton} />
        <Button title="Salir" tamano="chico" onPress={confirmarSalida} style={styles.boton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignSelf: 'stretch', gap: 6 },
  titulo: { color: '#fff', fontSize: 17, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  texto: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 20 },
  centrado: { textAlign: 'center' },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  boton: { flexGrow: 1, width: 'auto', marginVertical: 0, paddingHorizontal: 12 },
  tituloCompacto: { fontSize: 15 },
  textoCompacto: { fontSize: 13, lineHeight: 18 },
  botonesCompactos: { flexDirection: 'column', alignItems: 'stretch' },
});
