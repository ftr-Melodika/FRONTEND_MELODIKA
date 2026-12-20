// Archivo: src/components/leccion/cejilla/BotonRevisarCuerdas.js
// Ayuda para un acorde con cejilla que no sale: después de MIN_FALLOS_PARA_REVISAR intentos fallidos
// aparece "Revisar cuerda por cuerda", que abre la revisión (RevisionCuerdas) en un cartel.
// Mientras el cartel está abierto, quien lo usa tiene que apagar su propia detección: la revisión
// abre su micrófono y solo puede haber un dueño a la vez. Al cerrarlo se sigue con el mismo acorde.
import { Modal, View, StyleSheet } from 'react-native';
import { PROPS_CORTINA, colorCortina } from '../../../theme/cortina';
import { Button } from '../../ui/Button';
import { RevisionCuerdas } from './RevisionCuerdas';
import { VISTA_NORMAL, VistaLeccionContext } from '../../../context/VistaLeccionContext';
import { detectarCejillas } from '../../../utils/musica/cejilla';

export const MIN_FALLOS_PARA_REVISAR = 3;

// Si conviene ofrecer la revisión para este objetivo
export function ofrecerRevision(objetivo, intentosFallidos) {
  return objetivo?.tipo === 'acorde'
    && intentosFallidos >= MIN_FALLOS_PARA_REVISAR
    && detectarCejillas(objetivo.posiciones).length > 0;
}

export function BotonRevisarCuerdas({ objetivo, visible, abierto, onAbrir, onCerrar }) {
  return (
    <>
      {visible && (
        <Button title="Revisar cuerda por cuerda" tamano="chico" variant="secondary" style={styles.boton} onPress={onAbrir} />
      )}
      <Modal visible={abierto} {...PROPS_CORTINA} animationType="fade" onRequestClose={onCerrar}>
        <View style={styles.fondo}>
          {/* La revisión tiene sus propios botones, aunque la clase sea inmersiva */}
          <VistaLeccionContext.Provider value={VISTA_NORMAL}>
            {abierto ? <RevisionCuerdas acorde={objetivo} onCerrar={onCerrar} /> : null}
          </VistaLeccionContext.Provider>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  boton: { alignSelf: 'center', width: 'auto', marginVertical: 4 },
  fondo: { flex: 1, backgroundColor: colorCortina('rgba(0,0,0,0.65)'), justifyContent: 'center', alignItems: 'center', padding: 16 },
});
