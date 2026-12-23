// Archivo: src/components/leccion/pasos/TheoryStep.js
import { View, ScrollView, StyleSheet } from 'react-native';
import { PasoLayout } from './PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, TEXTO_TERMINAR } from './BotonesPaso';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

// Si es el último paso de la lección, en vez de "Siguiente" mostramos "Terminar Lección"
export const TheoryStep = ({ textoPrincipal, textoDestacado, onBack, onNext, esUltimo, finishing }) => {
  return (
    <PasoLayout>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <Text style={styles.textoPrincipal}>{textoPrincipal}</Text>
        {!!textoDestacado && (
          <View style={styles.destacadoBox}>
            <Text style={styles.textoDestacado}>{textoDestacado}</Text>
          </View>
        )}
      </ScrollView>

      <BotonesPaso style={styles.filaBotones}>
        <BotonAtras onPress={onBack} />
        <BotonPrincipal
          title={esUltimo ? TEXTO_TERMINAR : 'Siguiente'}
          iconoDerecha={esUltimo ? undefined : 'adelante'}
          onPress={onNext}
          loading={finishing}
          destacado={esUltimo}
        />
      </BotonesPaso>
    </PasoLayout>
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  textoPrincipal: { color: '#fff', fontSize: 18, textAlign: 'center', marginBottom: 20, lineHeight: 26 },
  destacadoBox: { backgroundColor: 'rgba(178, 140, 255, 0.1)', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: COLORES.lila },
  textoDestacado: { color: COLORES.verde, fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
  filaBotones: { paddingTop: 6 },
});
