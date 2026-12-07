// Foto, nombre y descripción del grupo.
import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { InputField } from '../../form/campos/InputField';
import { CampoTexto } from '../../form/CampoTexto';
import { AvatarPicker } from '../../form/campos/AvatarPicker';
import { cambiosDelGrupo, MAXIMO_DESCRIPCION_GRUPO, MAXIMO_NOMBRE_GRUPO, MINIMO_NOMBRE_GRUPO } from '../../../utils/social/grupos';

export function DatosGrupo({ grupo, guardando, ocupado, onGuardar }) {
  const [nombre, setNombre] = useState(grupo.nombre ?? '');
  const [descripcion, setDescripcion] = useState(grupo.descripcion ?? '');
  const [foto, setFoto] = useState(grupo.fotoUrl ?? '');
  const cambios = cambiosDelGrupo(grupo, nombre, descripcion, foto);
  const nombreCorto = nombre.trim().length < MINIMO_NOMBRE_GRUPO;

  return (
    <View style={styles.columnas}>
      <AvatarPicker value={foto} onChange={setFoto} nombre={nombre} textoPermiso="Necesitamos acceso a tus fotos para elegir la foto del grupo." />
      <ScrollView style={styles.columna} keyboardShouldPersistTaps="handled">
        <InputField placeholder="Nombre del grupo" value={nombre} onChangeText={setNombre} maxLength={MAXIMO_NOMBRE_GRUPO} autoCapitalize="sentences" />
        {nombreCorto ? <Text style={styles.ayuda}>El nombre debe tener al menos {MINIMO_NOMBRE_GRUPO} caracteres.</Text> : null}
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
        <Text style={styles.ayuda}>{descripcion.length} / {MAXIMO_DESCRIPCION_GRUPO}</Text>
        <Button title="Guardar cambios" onPress={() => onGuardar(cambios)} loading={guardando} disabled={!cambios || nombreCorto || ocupado} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  descripcion: { minHeight: 70, color: '#fff', fontSize: 14, padding: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4, marginBottom: 4 },
});
