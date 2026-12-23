// Archivo: src/components/leccion/cejilla/RevisionCuerdas.js
// Revisión cuerda por cuerda de un acorde con cejilla que no sale: con el acorde armado, se toca cada
// cuerda sola, de la más grave a la más aguda. Si suena bien se marca ✓; si falla 2 veces o pasa un rato
// sin sonar, queda marcada como apagada y se sigue. Al final, un consejo por cada cuerda que sonó mal.
// Es solo el contenido: quien lo muestra lo pone dentro de un Modal y apaga su propia detección mientras
// está abierto (este componente es el dueño del micrófono). La lógica pura está en utils/musica/cejilla.js.
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { GuitarNeck } from '../mastil/GuitarNeck';
import { EstadoDeteccion } from '../practica/EstadoDeteccion';
import { useDeteccionPractica } from '../../../hooks/microfono/ejercicios/useDeteccionPractica';
import { objetivoDeCuerda, ordenDeRevision, resumenRevision } from '../../../utils/musica/cejilla';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

const FALLOS_PARA_MARCAR = 2; // Intentos fallidos con los que la cuerda queda como apagada
const MS_POR_CUERDA = 8000; // Escuchando este rato sin acertar, también queda como apagada
const MS_VER_RESULTADO = 800; // Lo que se ve el ✓ o el ✗ antes de pasar a la cuerda siguiente

// "Repetir revisión" vuelve a montar la revisión desde la primera cuerda
export function RevisionCuerdas({ acorde, onCerrar }) {
  const [ronda, setRonda] = useState(0);
  return <Revision key={ronda} acorde={acorde} onCerrar={onCerrar} onRepetir={() => setRonda((n) => n + 1)} />;
}

// Cuenta los intentos fallidos de la cuerda actual. Solo suma lo que crece `intentosFallidos` (del hook
// de detección), así no importa si el hook lo vuelve a 0 al cambiar de nota o no.
function useFallosDeCuerda(intentosFallidos, indice) {
  const [fallos, setFallos] = useState(0);
  const anterior = useRef(intentosFallidos);
  useEffect(() => {
    if (intentosFallidos > anterior.current) setFallos((n) => n + intentosFallidos - anterior.current);
    anterior.current = intentosFallidos;
  }, [intentosFallidos]);
  useEffect(() => setFallos(0), [indice]);
  return fallos;
}

function Revision({ acorde, onCerrar, onRepetir }) {
  const cuerdas = useMemo(() => ordenDeRevision(acorde?.posiciones), [acorde]);
  // Un objetivo fijo por cuerda: el detector se reinicia cuando cambia el objeto
  const objetivos = useMemo(() => cuerdas.map(objetivoDeCuerda), [cuerdas]);
  const [resultados, setResultados] = useState([]); // [{ cuerda, bien }]
  const [marcada, setMarcada] = useState(null); // true/false mientras se ve el resultado de la cuerda actual
  const indice = resultados.length;
  const terminada = indice >= cuerdas.length;
  const objetivo = terminada ? null : objetivos[indice];

  // El micrófono queda abierto entre cuerda y cuerda; se cierra al terminar la revisión
  const { estado, lectura, aprobado, intentosFallidos = 0 } = useDeteccionPractica(objetivo, !terminada, { seguirAlAprobar: true });
  const fallos = useFallosDeCuerda(intentosFallidos, indice);
  const escuchando = estado === 'escuchando';

  const marcar = (bien) => {
    if (!terminada && marcada === null) setMarcada(bien);
  };
  useEffect(() => {
    if (aprobado) marcar(true);
  }, [aprobado]);
  useEffect(() => {
    if (fallos >= FALLOS_PARA_MARCAR) marcar(false);
  }, [fallos]);
  // El tiempo corre solo mientras se escucha (no mientras se prepara el micrófono o se mide el ruido)
  useEffect(() => {
    if (!escuchando || terminada || marcada !== null) return undefined;
    const espera = setTimeout(() => marcar(false), MS_POR_CUERDA);
    return () => clearTimeout(espera);
  }, [escuchando, indice, marcada]);
  // Se ve el resultado un momento y se pasa a la cuerda siguiente
  useEffect(() => {
    if (marcada === null) return undefined;
    const espera = setTimeout(() => {
      setResultados((lista) => [...lista, { cuerda: cuerdas[lista.length].cuerda, bien: marcada }]);
      setMarcada(null);
    }, MS_VER_RESULTADO);
    return () => clearTimeout(espera);
  }, [marcada]);

  const resumen = useMemo(() => (terminada ? resumenRevision(resultados, acorde?.posiciones) : null), [terminada, resultados, acorde]);
  const cuerdaActual = terminada ? null : cuerdas[indice].cuerda;

  return (
    <View style={styles.tarjeta}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo} numberOfLines={1}>{terminada ? 'Así sonó cada cuerda' : 'Revisemos cuerda por cuerda'}</Text>
        <FilaCuerdas cuerdas={cuerdas} resultados={resultados} actual={cuerdaActual} marcada={marcada} />
      </View>

      {terminada ? (
        <View style={styles.resumen} accessibilityLiveRegion="polite">
          {resumen.consejos.map((consejo) => (
            <Text key={consejo} style={[styles.consejo, resumen.todasBien && styles.consejoBien]}>{consejo}</Text>
          ))}
        </View>
      ) : (
        <>
          <Text style={styles.texto} numberOfLines={2}>
            Armá el {acorde?.nombre} y tocá solo la cuerda {cuerdaActual}, dejándola sonar.
          </Text>
          <GuitarNeck posiciones={acorde?.posiciones} resaltar={cuerdaActual} correcto={marcada === true} />
          {marcada === false ? (
            <Text style={styles.apagada} accessibilityLiveRegion="polite">La cuerda {cuerdaActual} no sonó clara. Seguimos con la siguiente.</Text>
          ) : (
            <EstadoDeteccion objetivo={objetivo} estado={estado} lectura={lectura} aprobado={marcada === true} compacto />
          )}
        </>
      )}

      <View style={styles.botones}>
        <Button title="Volver al acorde" variant="secondary" tamano="chico" onPress={onCerrar} style={styles.boton} />
        {terminada && <Button title="Repetir revisión" tamano="chico" icono="cambiar" onPress={onRepetir} style={[styles.boton, styles.botonPrincipal]} />}
      </View>
    </View>
  );
}

// Un círculo por cuerda, en el orden de la revisión: verde si sonó, rosa si sonó apagada, borde en la actual
function FilaCuerdas({ cuerdas, resultados, actual, marcada }) {
  return (
    <View style={styles.fila}>
      {cuerdas.map(({ cuerda }) => {
        const resultado = resultados.find((r) => r.cuerda === cuerda);
        const bien = resultado ? resultado.bien : cuerda === actual ? marcada : null;
        const texto = bien === true ? '✓' : bien === false ? '✗' : String(cuerda);
        const estadoTexto = bien === true ? 'suena bien' : bien === false ? 'suena apagada' : cuerda === actual ? 'ahora' : 'falta';
        return (
          <View
            key={cuerda}
            style={[styles.circulo, cuerda === actual && styles.circuloActual, bien === true && styles.circuloBien, bien === false && styles.circuloMal]}
            accessibilityLabel={`Cuerda ${cuerda}: ${estadoTexto}`}
          >
            <Text style={[styles.circuloTexto, bien !== null && styles.circuloTextoMarcado]}>{texto}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: { width: '100%', maxWidth: 720, padding: 14, gap: 8, borderRadius: 20, backgroundColor: '#111122', borderWidth: 1, borderColor: COLORES.lila },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titulo: { flex: 1, color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  texto: { color: 'rgba(255,255,255,0.85)', fontSize: 14, textAlign: 'center' },
  apagada: { alignSelf: 'center', color: COLORES.rosa, fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  resumen: { gap: 8, paddingVertical: 6 },
  consejo: { color: '#fff', fontSize: 15, lineHeight: 21 },
  consejoBien: { color: COLORES.verde, fontWeight: 'bold', textAlign: 'center' },
  botones: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  boton: { width: 'auto', minWidth: 170, paddingHorizontal: 18 },
  botonPrincipal: { backgroundColor: COLORES.violeta },
  fila: { flexDirection: 'row', gap: 6 },
  circulo: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 2, borderColor: 'transparent' },
  circuloActual: { borderColor: '#fff' },
  circuloBien: { backgroundColor: COLORES.verde },
  circuloMal: { backgroundColor: COLORES.rosa },
  circuloTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  circuloTextoMarcado: { color: '#10300f' },
});
