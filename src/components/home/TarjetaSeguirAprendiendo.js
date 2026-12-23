// Archivo: src/components/home/TarjetaSeguirAprendiendo.js
// La tarjeta grande de Inicio: el curso en el que estás, cuánto llevás, "Seguir" (abre el mapa de ese curso)
// y "Ver cursos" (la lista). Abajo, la franja de la clase pendiente, si hay una (`pendiente`).
// Se estira para llenar la altura de la columna: el curso y la barra quedan arriba y los botones abajo.
// El tutorial ilumina la tarjeta y cada botón, pero solo si se muestra un curso (sin curso, esos pasos se saltean).
import { View, StyleSheet } from 'react-native';
import { TarjetaVidrio } from '../ui/tarjetas/TarjetaVidrio';
import { Button } from '../ui/Button';
import { EstadoError } from '../ui/estados/EstadoError';
import { EstadoVacio } from '../ui/estados/EstadoLista';
import { ListaSkeleton } from '../ui/estados/Skeleton';
import { Icono } from '../icono/Icono';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const textoAvance = (avance) => `${avance.hechas} de ${avance.total} ${avance.total === 1 ? 'clase' : 'clases'}`;

// `estado`: lo que arma useInicio para el curso ({ cargando, error, reintentar, reintentando, hayCursos, actual, avance })
export function TarjetaSeguirAprendiendo({ estado, onSeguir, onVerCursos, pendiente }) {
  const { cargando, error, hayCursos, actual: curso, avance } = estado;

  const conCurso = !cargando && !error && hayCursos && !!curso;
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
        <View>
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
        </View>
        <View style={styles.botones}>
          <ObjetivoTutorial id="botonSeguir" style={styles.celda}>
            <Button title="Seguir" iconoDerecha="adelante" tamano="chico" onPress={() => onSeguir(curso)} style={styles.boton} />
          </ObjetivoTutorial>
          <ObjetivoTutorial id="botonVerCursos" style={styles.celda}>
            <Button title="Ver cursos" variant="secondary" tamano="chico" onPress={onVerCursos} style={styles.boton} />
          </ObjetivoTutorial>
        </View>
      </>
    );
  }

  return (
    <ObjetivoTutorial id={conCurso ? 'tarjetaSeguir' : undefined} style={styles.objetivo}>
      <TarjetaVidrio style={styles.tarjeta}>
        <View style={styles.encabezado}>
          <Icono nombre="guitarra" tamano={20} />
          <Text style={styles.titulo}>Seguir aprendiendo</Text>
        </View>
        <View style={styles.cuerpo}>
          {contenido}
        </View>
        {pendiente}
      </TarjetaVidrio>
    </ObjetivoTutorial>
  );
}

const styles = StyleSheet.create({
  objetivo: { flex: 1 },
  tarjeta: { flex: 1, width: '100%', maxWidth: undefined, alignSelf: 'stretch', paddingVertical: 14, paddingHorizontal: 18, borderRadius: 20 },
  cuerpo: { flex: 1, justifyContent: 'space-between' },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 6 },
  titulo: { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textTransform: 'uppercase', letterSpacing: 0.5 },
  curso: { color: '#fff', fontSize: 28, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  avance: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  barra: { flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  barraLlena: { height: '100%', borderRadius: 4, backgroundColor: COLORES.verde },
  detalle: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  botones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  celda: { flex: 1 },
  boton: { width: 'auto', marginVertical: 0 },
});
