// Foto, nombre y descripción del grupo.
import { View, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { InputField } from '../../form/campos/InputField';
import { FormScroll } from '../../form/FormScroll';
import { CampoTexto } from '../../form/CampoTexto';
import { AvatarPicker } from '../../form/campos/AvatarPicker';
import { cambiosDelGrupo, MAXIMO_DESCRIPCION_GRUPO, MAXIMO_NOMBRE_GRUPO, MINIMO_NOMBRE_GRUPO } from '../../../utils/social/grupos';
import { Text } from '../../ui/Texto';

// `borrador`: solo los campos tocados; los demás muestran lo que tiene el grupo
export function DatosGrupo({ grupo, borrador, onBorrador, guardando, ocupado, onGuardar }) {
  const nombre = borrador.nombre ?? grupo.nombre ?? '';
  const descripcion = borrador.descripcion ?? grupo.descripcion ?? '';
  const foto = borrador.foto ?? grupo.fotoUrl ?? '';
  const editar = (campo) => (valor) => onBorrador((actual) => ({ ...actual, [campo]: valor }));
  const cambios = cambiosDelGrupo(grupo, nombre, descripcion, foto);
  const nombreCorto = nombre.trim().length < MINIMO_NOMBRE_GRUPO;

  return (
    <View style={styles.columnas}>
      <AvatarPicker value={foto} onChange={editar('foto')} nombre={nombre} textoPermiso="Necesitamos acceso a tus fotos para elegir la foto del grupo." />
      {/* Sube el campo que se está escribiendo para que el teclado no lo tape */}
      <FormScroll style={styles.columna}>
        <InputField placeholder="Nombre del grupo" value={nombre} onChangeText={editar('nombre')} maxLength={MAXIMO_NOMBRE_GRUPO} autoCapitalize="sentences" />
        {nombreCorto ? <Text style={styles.ayuda}>El nombre debe tener al menos {MINIMO_NOMBRE_GRUPO} caracteres.</Text> : null}
        <CampoTexto
          style={styles.descripcion}
          placeholder="¿De qué se trata? (opcional)"
          placeholderTextColor="rgba(255, 255, 255, 0.7)"
          value={descripcion}
          onChangeText={editar('descripcion')}
          maxLength={MAXIMO_DESCRIPCION_GRUPO}
          multiline
          textAlignVertical="top"
        />
        <Text style={styles.ayuda}>{descripcion.length} / {MAXIMO_DESCRIPCION_GRUPO}</Text>
        <Button title="Guardar cambios" onPress={() => onGuardar(cambios)} loading={guardando} disabled={!cambios || nombreCorto || ocupado} />
      </FormScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  descripcion: { minHeight: 70, color: '#fff', fontSize: 14, padding: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4, marginBottom: 4 },
});
