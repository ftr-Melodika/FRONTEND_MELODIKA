// Archivo: src/components/home/TarjetaSeguirAprendiendo.js
// La tarjeta grande de Inicio: el curso en el que estás, cuánto llevás, "Seguir" (abre el mapa de ese curso)
// y "Ver cursos" (la lista). Abajo, la franja de la clase pendiente, si hay una (`pendiente`).
import { View, Text, StyleSheet } from 'react-native';
import { TarjetaVidrio } from '../ui/tarjetas/TarjetaVidrio';
import { Button } from '../ui/Button';
import { EstadoError } from '../ui/estados/EstadoError';
import { EstadoVacio } from '../ui/estados/EstadoLista';
import { ListaSkeleton } from '../ui/estados/Skeleton';
import { Icono } from '../icono/Icono';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';

const textoAvance = (avance) => `${avance.hechas} de ${avance.total} ${avance.total === 1 ? 'clase' : 'clases'}`;

// `estado`: lo que arma useInicio para el curso ({ cargando, error, reintentar, reintentando, hayCursos, actual, avance })
export function TarjetaSeguirAprendiendo({ estado, onSeguir, onVerCursos, pendiente }) {
  const { cargando, error, hayCursos, actual: curso, avance } = estado;

  let contenido;
  if (cargando) {
    contenido = <ListaSkeleton cantidad={2} alto={38} />;
  } else if (error) {
    contenido = <EstadoError mensaje={error} onReintentar={estado.reintentar} reintentando={estado.reintentando} />;
  } else if (!hayCursos || !curso) {
    contenido = <EstadoVacio texto="Todavía no hay cursos disponibles. Volvé a fijarte en un rato." />;
  } else {
    contenido = (
      <>
        <Text style={styles.curso} numberOfLines={2}>{curso.nombre}</Text>
        {curso.completado ? (
          <Text style={styles.detalle}>¡Curso terminado!</Text>
        ) : (
          avance && (
            <View style={styles.avance}>
              <View style={styles.barra}>
                <View style={[styles.barraLlena, { width: `${avance.porcentaje}%` }]} />
              </View>
              <Text style={styles.detalle}>{textoAvance(avance)}</Text>
            </View>
          )
        )}
        <View style={styles.botones}>
          <Button title="Seguir" iconoDerecha="adelante" tamano="chico" onPress={() => onSeguir(curso)} style={styles.boton} />
          <Button title="Ver cursos" variant="secondary" tamano="chico" onPress={onVerCursos} style={styles.boton} />
        </View>
      </>
    );
  }

  return (
    <TarjetaVidrio style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <Icono nombre="guitarra" tamano={20} />
        <Text style={styles.titulo}>Seguir aprendiendo</Text>
      </View>
      {contenido}
      {pendiente}
    </TarjetaVidrio>
  );
}

const styles = StyleSheet.create({
  tarjeta: { width: '100%', maxWidth: undefined, alignSelf: 'stretch', paddingVertical: 14, paddingHorizontal: 18, borderRadius: 20 },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  titulo: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5 },
  curso: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  avance: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  barra: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  barraLlena: { height: '100%', borderRadius: 4, backgroundColor: COLORES.verde },
  detalle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600', marginTop: 4 },
  botones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  boton: { flex: 1, width: 'auto', marginVertical: 0 },
});
