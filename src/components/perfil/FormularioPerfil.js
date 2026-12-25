// Archivo: src/components/perfil/FormularioPerfil.js
// Los campos del perfil, al crearlo y al editarlo (estado: useFormularioPerfil).
// Los botones y lo propio de cada pantalla van después, en la pantalla.
import { StyleSheet } from 'react-native';
import { InputField } from '../form/campos/InputField';
import { AvatarPicker } from '../form/campos/AvatarPicker';
import { DatePickerField } from '../form/campos/selectores/DatePickerField';
import { PaisField } from '../form/campos/selectores/PaisField';
import { DropdownField } from '../form/campos/selectores/DropdownField';
import { ModoZurdoField } from '../form/campos/ModoZurdoField';
import { OPCIONES_GENERO } from '../../data/generos';
import { Text } from '../ui/Texto';

// editando: el nombre de usuario no se puede cambiar
// La opción para quitar el género ("Sin especificar", valor '') ya viene en OPCIONES_GENERO:
// no se agrega otra, porque dos opciones con el mismo valor repiten la `key` de la lista.
export function FormularioPerfil({ valores, onCambiar, editando = false }) {
  const alCambiar = (campo) => (valor) => onCambiar(campo, valor);

  return (
    <>
      <Text style={styles.aviso}>Cuantos más datos completes, mejor va a ser tu experiencia en Melodika.</Text>
      <AvatarPicker value={valores.fotoUrl} onChange={alCambiar('fotoUrl')} nombre={valores.nombre} />
      <InputField placeholder="Nombre" value={valores.nombre} onChangeText={alCambiar('nombre')} />
      <InputField
        placeholder="Nombre de usuario"
        value={valores.username}
        onChangeText={alCambiar('username')}
        editable={!editando}
        style={editando && styles.soloLectura}
      />
      <DatePickerField onDateChange={alCambiar('fechaNacimiento')} initialValue={valores.fechaNacimiento} />
      <PaisField value={valores.pais} onSelect={alCambiar('pais')} />
      <Text style={styles.etiqueta}>Género (opcional)</Text>
      <DropdownField label="Género (opcional)" options={OPCIONES_GENERO} value={valores.genero} onSelect={alCambiar('genero')} />
      <ModoZurdoField value={valores.esZurdo} onChange={alCambiar('esZurdo')} />
    </>
  );
}

const styles = StyleSheet.create({
  soloLectura: { opacity: 0.6 },
  etiqueta: { color: '#fff', fontSize: 13, fontWeight: '700', marginBottom: 4 },
  aviso: { color: 'rgba(255, 255, 255, 0.85)', fontSize: 13, textAlign: 'center', marginBottom: 8 },
});
