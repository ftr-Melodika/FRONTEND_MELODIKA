// Archivo: src/components/leccion/pasos/AfinacionStep.js
// Paso de una lección de afinación: guía cuerda por cuerda con el afinador y, cuando están todas
// afinadas, habilita terminar. Si no hay micrófono, o pasan 3 minutos, se puede saltear sin XP.
import { View, StyleSheet } from 'react-native';
import { PasoLayout } from './PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, BotonSaltear, TEXTO_TERMINAR } from './BotonesPaso';
import { AvisoMicrofono } from '../practica/EstadoDeteccion';
import { microfonoCaido } from '../../../utils/musica/microfono/microfono';
import { LecturaAfinador, COLOR_AFINADA } from '../../afinador/LecturaAfinador';
import { useAfinacionGuiada } from '../../../hooks/microfono/ejercicios/useAfinacionGuiada';
import { useTrasDemora } from '../../../hooks/ui/useTrasDemora';
import { useAutoTerminar } from '../../../hooks/ui/useAutoTerminar';
import { COLORES } from '../../../theme/colores';
import { ObjetivoTutorial } from '../../tutorial/ObjetivoTutorial';
import { Text } from '../../ui/Texto';
import { FUENTE_TITULO } from '../../../theme/fuentes';

const SEGUNDOS_PARA_SALTEAR = 180; // Todas las clases que siguen necesitan la guitarra afinada
const AVISO_SALTEAR = 'Las próximas clases necesitan la guitarra afinada. Si saltás, afinala antes desde el Afinador.';

export function AfinacionStep({ afinacion, onBack, onFinish, finishing, textoFinal = TEXTO_TERMINAR, autoTerminar = false }) {
  const { cuerdas, toleranciaCents, msEstable } = afinacion;
  const { estado, frecuencia, resultado, cuerdaElegida, afinadas, terminado } = useAfinacionGuiada({ cuerdas, toleranciaCents, msEstable });
  const puedeSaltear = useTrasDemora(SEGUNDOS_PARA_SALTEAR * 1000);
  const sinMicrofono = microfonoCaido(estado);
  const actual = cuerdas.find((c) => c.cuerda === cuerdaElegida);
  const ofreceSaltear = !terminado && (puedeSaltear || sinMicrofono);

  useAutoTerminar(autoTerminar && terminado, onFinish);

  return (
    <PasoLayout>
      {/* Las cuerdas y la lectura las señala el tutorial de bienvenida en la primera clase */}
      <ObjetivoTutorial id="cuerdasAfinacion">
        <View style={styles.cuerdas} accessibilityLabel={`${afinadas.length} de ${cuerdas.length} cuerdas afinadas`}>
          {cuerdas.map(({ cuerda, nota }) => {
            const hecha = afinadas.includes(cuerda);
            const activa = !terminado && cuerda === cuerdaElegida;
            return (
              <View key={cuerda} style={[styles.chip, hecha && styles.chipHecho, activa && styles.chipActivo]}>
                <Text style={styles.chipTexto}>{hecha ? '✓ ' : ''}{cuerda} • {nota}</Text>
              </View>
            );
          })}
        </View>
      </ObjetivoTutorial>

      <ObjetivoTutorial id="lecturaAfinacion" style={styles.lectura}>
        {terminado ? (
          <>
            <Text style={[styles.listo, { color: COLOR_AFINADA }]}>¡Guitarra afinada!</Text>
            <Text style={styles.texto}>Afinaste las {cuerdas.length} cuerdas. Ya podés terminar la lección.</Text>
          </>
        ) : estado === 'escuchando' ? (
          <>
            {actual && <Text style={styles.guia}>Tocá la cuerda {actual.cuerda} ({actual.nota}) al aire y girá su clavija</Text>}
            <LecturaAfinador resultado={resultado} frecuencia={frecuencia} toleranciaCents={toleranciaCents} compacta />
          </>
        ) : (
          <AvisoMicrofono estado={estado} />
        )}
      </ObjetivoTutorial>

      {ofreceSaltear ? <Text style={styles.aviso} accessibilityLiveRegion="polite">{AVISO_SALTEAR}</Text> : null}

      <BotonesPaso>
        <BotonAtras onPress={onBack} />
        {ofreceSaltear ? (
          <BotonSaltear onFinish={onFinish} finishing={finishing} />
        ) : (
          <BotonPrincipal
            title={textoFinal}
            onPress={() => onFinish()}
            loading={finishing && terminado}
            disabled={!terminado}
          />
        )}
      </BotonesPaso>
    </PasoLayout>
  );
}

const styles = StyleSheet.create({
  cuerdas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: 'transparent' },
  chipHecho: { backgroundColor: 'rgba(50,205,50,0.35)' },
  chipActivo: { borderColor: '#fff', backgroundColor: COLORES.violeta },
  chipTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  lectura: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
  guia: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 2, textAlign: 'center' },
  listo: { fontSize: 32, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  texto: { color: '#fff', fontSize: 15, textAlign: 'center', marginTop: 4 },
  aviso: { color: COLORES.amarillo, fontSize: 12, textAlign: 'center' },
});
