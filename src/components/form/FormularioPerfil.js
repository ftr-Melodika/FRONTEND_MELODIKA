// Archivo: src/components/form/FormularioPerfil.js
// Los campos del perfil, al crearlo y al editarlo (estado: useFormularioPerfil).
// Los botones y lo propio de cada pantalla van después, en la pantalla.
import { StyleSheet } from 'react-native';
import { InputField } from '../InputField';
import { AvatarPicker } from './AvatarPicker';
import { DatePickerField } from './DatePickerField';
import { PaisField } from './PaisField';
import { DropdownField } from './DropdownField';
import { ModoZurdoField } from './ModoZurdoField';
import { OPCIONES_GENERO } from '../../data/generos';

const SIN_GENERO = { label: 'Sin género', value: '' };

// editando: el nombre de usuario no se puede cambiar
export function FormularioPerfil({ valores, onCambiar, editando = false }) {
  const alCambiar = (campo) => (valor) => onCambiar(campo, valor);
  // Como en el país: la opción para quitarlo aparece solo si hay uno elegido
  const opcionesGenero = valores.genero ? [...OPCIONES_GENERO, SIN_GENERO] : OPCIONES_GENERO;

  return (
    <>
      <AvatarPicker value={valores.fotoUrl} onChange={alCambiar('fotoUrl')} nombre={valores.nombre} />
      <InputField placeholder="Nombre completo" value={valores.nombre} onChangeText={alCambiar('nombre')} />
      <InputField
        placeholder="Nombre de usuario"
        value={valores.username}
        onChangeText={alCambiar('username')}
        editable={!editando}
        style={editando && styles.soloLectura}
      />
      <DatePickerField onDateChange={alCambiar('fechaNacimiento')} initialValue={valores.fechaNacimiento} />
      <PaisField value={valores.pais} onSelect={alCambiar('pais')} />
      <DropdownField label="Género" options={opcionesGenero} value={valores.genero} onSelect={alCambiar('genero')} />
      <ModoZurdoField value={valores.esZurdo} onChange={alCambiar('esZurdo')} />
    </>
  );
}

const styles = StyleSheet.create({
  soloLectura: { opacity: 0.6 },
});
