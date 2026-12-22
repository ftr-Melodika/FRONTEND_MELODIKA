// Elegir amigos para sumar a un grupo que ya existe.
import { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { SelectorAmigos } from '../SelectorAmigos';
import { EstadoError } from '../../ui/estados/EstadoError';
import { alternarSeleccion } from '../../../utils/social/amigos';
import { amigosParaAgregar } from '../../../utils/social/grupos';
import { useAmigos, mensajeError } from '../../../hooks/useConsultas';
import { Text } from '../../ui/Texto';

export function AgregarMiembros({ miId, miembros, agregando, onAgregar, onVolver }) {
  // Con la misma caché que la lista de amigos: si ya se vieron, aparecen al instante
  const consulta = useAmigos(miId);
  const amigos = consulta.data;
  const error = mensajeError(consulta);
  const [seleccionados, setSeleccionados] = useState(() => new Set());

  const disponibles = useMemo(() => amigosParaAgregar(amigos, miembros), [amigos, miembros]);

  let contenido;
  if (error) contenido = <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />;
  else if (!amigos) contenido = <Text style={styles.texto}>Cargando tus amigos...</Text>;
  else if (disponibles.length === 0) contenido = <Text style={styles.texto}>No tenés amigos para agregar: o ya están todos en el grupo o todavía no sumaste a nadie.</Text>;
  else {
    contenido = <SelectorAmigos amigos={disponibles} seleccionados={seleccionados} onAlternar={(id) => setSeleccionados((actual) => alternarSeleccion(actual, id))} />;
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.contenido}>{contenido}</View>
      <View style={styles.botones}>
        {onVolver ? <Button title="Volver" icono="volver" variant="secondary" onPress={onVolver} disabled={agregando} tamano="chico" style={styles.boton} /> : null}
        <Button
          title={seleccionados.size > 0 ? `Agregar (${seleccionados.size})` : 'Agregar'}
          onPress={() => onAgregar([...seleccionados])}
          loading={agregando}
          disabled={seleccionados.size === 0}
          tamano="chico"
          style={styles.boton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  contenido: { flex: 1 },
  texto: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center', marginTop: 10 },
  botones: { flexDirection: 'row', gap: 10 },
  boton: { flex: 1, marginTop: 8 },
});
