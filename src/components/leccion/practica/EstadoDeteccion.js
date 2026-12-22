// Archivo: src/components/leccion/practica/EstadoDeteccion.js
import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BotonPermisoMicrofono } from './BotonPermisoMicrofono';
import { AVISO_MIDIENDO } from '../../../utils/musica/microfono/medicionPrevia';
import { COLORES } from '../../../theme/colores';
import { cuerdasARevisar } from '../../../utils/musica/acordes';
import { consejoDeFallo } from '../../../utils/musica/consejos';
import { Text } from '../../ui/Texto';

// La detección se actualiza cada 150 ms: cada mensaje debe quedar lo suficiente para poder leerlo
const MS_MINIMO_MENSAJE = 1500;
// Desde cuántos intentos fallidos se muestra un consejo en lugar de lo que se oye
const INTENTOS_PARA_CONSEJO = 3;

const AVISOS = {
  pausado: 'Micrófono en pausa',
  iniciando: 'Preparando el micrófono…',
  midiendo: AVISO_MIDIENDO,
  'sin-permiso': 'Melodika necesita el micrófono para escucharte.',
  'no-disponible': 'La detección de sonido solo funciona en la app del celular.',
  error: 'No se pudo usar el micrófono. Puede estar ocupado por otra app.',
};

// Lo que dice el detector de un acorde que todavía no suena bien
// Cada nota que falta con sus cuerdas: "La (cuerda 3)", "Mi (cuerdas 4 y 1)"
function faltanteConCuerdas(nota, posiciones) {
  const cuerdas = cuerdasARevisar([nota], posiciones);
  if (cuerdas.length === 0) return nota;
  if (cuerdas.length === 1) return `${nota} (cuerda ${cuerdas[0]})`;
  return `${nota} (cuerdas ${cuerdas.slice(0, -1).join(', ')} y ${cuerdas[cuerdas.length - 1]})`;
}

function pistaDeAcorde(objetivo, lectura) {
  const partes = [];
  if (lectura.faltantes?.length) {
    partes.push(`Falta ${lectura.faltantes.map((nota) => faltanteConCuerdas(nota, objetivo.posiciones)).join(', ')}`);
  }
  if (lectura.desafinadas?.length) partes.push(`Desafinada: ${lectura.desafinadas.join(', ')}`);
  if (lectura.sobrantes?.length) partes.push(`Sobra ${lectura.sobrantes.join(', ')}`);
  return partes.join('  •  ');
}

function dondeTocar({ cuerda, traste }) {
  return traste === 0 ? `la cuerda ${cuerda} al aire` : `la cuerda ${cuerda} en el traste ${traste}`;
}

function textoDeLectura(objetivo, lectura) {
  const esAcorde = objetivo.tipo === 'acorde';
  if (!lectura?.hayNota) return esAcorde ? `Rasgueá ${objetivo.nombre}` : `Tocá ${objetivo.nombre}`;
  if (lectura.correcta) return '¡Eso es, dejalo sonar!';
  if (!esAcorde) {
    // Es la nota correcta, pero de otra cuerda: decir "Suena Mi, buscá Mi" no se entendería
    if (lectura.registro) {
      return `Es ${lectura.notaDetectada}, pero más ${lectura.registro}. Tocá ${dondeTocar(objetivo.posiciones[0])}`;
    }
    // Es la nota, pero corrida: está a mitad de camino de la de al lado y no cuenta
    if (lectura.afinacion) {
      return `Casi: es ${lectura.notaDetectada}, pero suena ${lectura.afinacion}. Revisá la afinación`;
    }
    return `Suena ${lectura.notaDetectada}, buscá ${objetivo.nombre}`;
  }

  return pistaDeAcorde(objetivo, lectura);
}

// Muestra el último mensaje recibido, pero sin cambiar antes de que pase el tiempo mínimo.
// Con `inmediato` no espera: avisar que va bien no puede llegar tarde.
function useMensajeLegible(texto, inmediato) {
  const [mostrado, setMostrado] = useState(texto);
  const mostradoDesde = useRef(Date.now());

  useEffect(() => {
    if (texto === mostrado) return undefined;
    const mostrar = () => {
      mostradoDesde.current = Date.now();
      setMostrado(texto);
    };
    const restante = MS_MINIMO_MENSAJE - (Date.now() - mostradoDesde.current);
    if (inmediato || restante <= 0) {
      mostrar();
      return undefined;
    }
    const espera = setTimeout(mostrar, restante);
    return () => clearTimeout(espera);
  }, [texto, mostrado, inmediato]);

  return mostrado;
}

// `compacto` (vista inmersiva): una cápsula centrada y más chica, para no tapar el mástil
// `intentosFallidos` y `ultimoFallo` (de useDeteccionPractica): tras varios intentos mal, en vez
// de lo que se oye se muestra un consejo para corregir (ver consejos.js)
export function EstadoDeteccion({ objetivo, estado, lectura, aprobado, compacto = false, intentosFallidos = 0, ultimoFallo = null }) {
  const consejo = intentosFallidos >= INTENTOS_PARA_CONSEJO && !lectura?.correcta ? consejoDeFallo(objetivo, ultimoFallo) : null;
  const texto = consejo ?? textoDeLectura(objetivo, lectura);
  const mensaje = useMensajeLegible(texto, !lectura || lectura.correcta);
  const esConsejo = consejo !== null && mensaje === consejo;

  if (aprobado) {
    return (
      <View style={[styles.caja, styles.cajaBien, compacto && styles.cajaCompacta]} accessibilityLiveRegion="polite">
        <Text style={styles.textoBien}>¡Correcto! Sonó {objetivo.nombre} 🎸</Text>
      </View>
    );
  }

  if (estado === 'escuchando' && esConsejo) {
    return (
      <View style={[styles.caja, styles.cajaConsejo, compacto && styles.cajaCompacta]} accessibilityLiveRegion="polite">
        <Text style={styles.textoConsejo} numberOfLines={3}>💡 {mensaje}</Text>
      </View>
    );
  }

  if (estado === 'escuchando') {
    return (
      <View style={[styles.caja, compacto && styles.cajaCompacta]}>
        <Text style={styles.texto} numberOfLines={2}>🎤 {mensaje}</Text>
      </View>
    );
  }

  return <AvisoMicrofono estado={estado} compacto={compacto} />;
}

// Lo que se muestra cuando el micrófono no está escuchando
export function AvisoMicrofono({ estado, compacto = false }) {
  return (
    <View style={[styles.caja, styles.fila, compacto && styles.cajaCompacta]} accessibilityLiveRegion="polite">
      <Text style={styles.textoSuave} numberOfLines={2}>{AVISOS[estado]}</Text>
      {estado === 'sin-permiso' && <BotonPermisoMicrofono style={styles.boton} />}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { width: '100%', minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6, marginBottom: 6, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.3)' },
  cajaBien: { backgroundColor: COLORES.verde },
  cajaCompacta: { width: 'auto', maxWidth: '90%', minHeight: 32, alignSelf: 'center', marginBottom: 0, borderRadius: 18, paddingVertical: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  texto: { color: '#fff', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  textoBien: { color: '#10300f', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  cajaConsejo: { backgroundColor: COLORES.amarillo },
  textoConsejo: { color: '#3a2a00', fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
  textoSuave: { flex: 1, color: '#fff', fontSize: 14 },
  boton: { width: 140, marginVertical: 0, paddingVertical: 6 },
});
