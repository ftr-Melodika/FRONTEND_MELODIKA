// Archivo: src/components/leccion/practica/BotonPermisoMicrofono.js
// Cuando un ejercicio no puede escuchar por falta de permiso: si el celular todavía deja preguntar,
// se pide acá; a los Ajustes solo cuando no queda otra.
import { Linking } from 'react-native';
import { Button } from '../../ui/Button';
import { usePermisoMicrofonoGlobal } from '../../../context/permisoMicrofonoBase';

export function BotonPermisoMicrofono({ style }) {
  const { puedePreguntar, pedirSiFalta } = usePermisoMicrofonoGlobal();
  return (
    <Button
      title={puedePreguntar ? 'Dar permiso' : 'Abrir ajustes'}
      variant="secondary"
      onPress={puedePreguntar ? pedirSiFalta : () => Linking.openSettings()}
      style={style}
    />
  );
}
