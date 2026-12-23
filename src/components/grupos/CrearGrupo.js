// Archivo: src/components/grupos/CrearGrupo.js
// Formulario de nuevo grupo: nombre, descripción e integrantes elegidos entre tus amigos.
// En horizontal (la app es landscape) el formulario va a la izquierda y los amigos a la derecha.
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { InputField } from '../form/campos/InputField';
import { FormScroll } from '../form/FormScroll';
import { CampoTexto } from '../form/CampoTexto';
import { SelectorAmigos } from './SelectorAmigos';
import { EstadoError } from '../ui/estados/EstadoError';
import { alternarSeleccion } from '../../utils/social/amigos';
import { MAXIMO_DESCRIPCION_GRUPO, MAXIMO_NOMBRE_GRUPO, MINIMO_NOMBRE_GRUPO } from '../../utils/social/grupos';
import { useServicioGrupos } from '../../hooks/useServicios';
import { useAccion } from '../../hooks/ui/useAccion';
import { useAmigos, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';
import { FUENTE_TITULO } from '../../theme/fuentes';

export function CrearGrupo({ miId, onCreado }) {
  const gruposService = useServicioGrupos();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [seleccionados, setSeleccionados] = useState(() => new Set());
  const { ocupado: enviando, error, setError, ejecutar } = useAccion();

  // Con la misma caché que la lista de amigos
  const consultaAmigos = useAmigos(miId);
  useActualizarAlEnfocar(consultaAmigos);
  const errorAmigos = mensajeError(consultaAmigos);

  const crear = async () => {
    const nombreLimpio = nombre.trim();
    if (nombreLimpio.length < MINIMO_NOMBRE_GRUPO) {
      setError(`El nombre debe tener al menos ${MINIMO_NOMBRE_GRUPO} caracteres.`);
      return;
    }
    await ejecutar(async () => {
      const grupo = await gruposService.crear(miId, {
        nombre: nombreLimpio,
        descripcion: descripcion.trim(),
        miembroIds: [...seleccionados],
      });
      setNombre('');
      setDescripcion('');
      setSeleccionados(new Set());
      onCreado(grupo);
    });
  };

  let listaAmigos;
  if (errorAmigos) listaAmigos = <EstadoError mensaje={errorAmigos} onReintentar={() => consultaAmigos.refetch()} reintentando={consultaAmigos.isFetching} />;
  else if (consultaAmigos.isPending) listaAmigos = <Text style={styles.cargando}>Cargando tus amigos...</Text>;
  else {
    listaAmigos = (
      <SelectorAmigos
        amigos={consultaAmigos.data}
        seleccionados={seleccionados}
        onAlternar={(id) => setSeleccionados((actual) => alternarSeleccion(actual, id))}
      />
    );
  }

  return (
    <View style={styles.fila}>
      <FormScroll style={styles.columnaForm} contentContainerStyle={styles.formContenido}>
        <InputField placeholder="Nombre del grupo" value={nombre} onChangeText={setNombre} maxLength={MAXIMO_NOMBRE_GRUPO} autoCapitalize="sentences" />
        <CampoTexto
          style={styles.descripcion}
          placeholder="¿De qué se trata? (opcional)"
          placeholderTextColor="rgba(255, 255, 255, 0.7)"
          value={descripcion}
          onChangeText={setDescripcion}
          maxLength={MAXIMO_DESCRIPCION_GRUPO}
          multiline
          textAlignVertical="top"
        />
        <Text style={styles.contadorTexto}>{descripcion.length} / {MAXIMO_DESCRIPCION_GRUPO}</Text>

        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button
          title={seleccionados.size > 0 ? `Crear grupo (${seleccionados.size + 1})` : 'Crear grupo'}
          onPress={crear}
          loading={enviando}
        />
      </FormScroll>

      <View style={styles.columnaAmigos}>
        <Text style={styles.titulo}>Elegí integrantes</Text>
        {listaAmigos}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flex: 1, flexDirection: 'row', gap: 20 },
  columnaForm: { flex: 1 },
  formContenido: { paddingBottom: 20 },
  columnaAmigos: { flex: 1.2 },
  titulo: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: FUENTE_TITULO, marginBottom: 8 },
  cargando: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center', marginTop: 16 },
  descripcion: { minHeight: 90, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, padding: 12, color: '#fff', fontSize: 15 },
  contadorTexto: { color: 'rgba(255,255,255,0.6)', fontSize: 11, textAlign: 'right', marginTop: 4 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginVertical: 8 },
});
