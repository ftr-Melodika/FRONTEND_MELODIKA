// Elegir amigos para sumar a un grupo que ya existe.
import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { SelectorAmigos } from '../SelectorAmigos';
import { EstadoError } from '../../avisos/EstadoError';
import { alternarSeleccion } from '../../../utils/social/amigos';
import { amigosParaAgregar } from '../../../utils/social/grupos';
import { useServicioAmistades } from '../../../hooks/useServicios';

export function AgregarMiembros({ miId, miembros, agregando, onAgregar, onVolver }) {
  const amistadesService = useServicioAmistades();
  // null mientras carga
  const [amigos, setAmigos] = useState(null);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [seleccionados, setSeleccionados] = useState(() => new Set());

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    // El error anterior queda a la vista mientras reintenta (con la ruedita en "Reintentar")
    amistadesService.obtenerAmigos(miId)
      .then((lista) => { if (!cancelado) { setAmigos(lista); setError(null); } })
      .catch((e) => { if (!cancelado) setError(e.message); })
      .finally(() => { if (!cancelado) setCargando(false); });
    return () => { cancelado = true; };
  }, [amistadesService, miId, intento]);

  const disponibles = useMemo(() => amigosParaAgregar(amigos, miembros), [amigos, miembros]);

  let contenido;
  if (error) {
    contenido = <EstadoError mensaje={error} onReintentar={() => setIntento((n) => n + 1)} reintentando={cargando} />;
  } else if (!amigos) contenido = <Text style={styles.texto}>Cargando tus amigos...</Text>;
  else if (disponibles.length === 0) contenido = <Text style={styles.texto}>No tenés amigos para agregar: o ya están todos en el grupo o todavía no sumaste a nadie.</Text>;
  else {
    contenido = <SelectorAmigos amigos={disponibles} seleccionados={seleccionados} onAlternar={(id) => setSeleccionados((actual) => alternarSeleccion(actual, id))} />;
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.contenido}>{contenido}</View>
      <View style={styles.botones}>
        {onVolver ? <Button title="Volver" icono="volver" variant="secondary" onPress={onVolver} disabled={agregando} style={styles.boton} /> : null}
        <Button
          title={seleccionados.size > 0 ? `Agregar (${seleccionados.size})` : 'Agregar'}
          onPress={() => onAgregar([...seleccionados])}
          loading={agregando}
          disabled={seleccionados.size === 0}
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
  boton: { flex: 1, minHeight: 40, paddingVertical: 6, marginVertical: 0, marginTop: 8 },
});
