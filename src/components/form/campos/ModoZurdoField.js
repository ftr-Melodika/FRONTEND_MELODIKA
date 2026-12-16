// Archivo: src/components/form/campos/ModoZurdoField.js
// Interruptor del modo zurdo, al crear y al editar un perfil (ver useZurdo).
import { FilaInterruptor } from './FilaInterruptor';

export function ModoZurdoField({ value, onChange }) {
  return (
    <FilaInterruptor
      titulo="Modo zurdo"
      detalle={value
        ? 'Mástiles, acordes, riffs y videos se ven como en un espejo, como tu guitarra.'
        : 'Activalo si sos zurdo: rasgueás con la mano izquierda y pisás con la derecha.'}
      value={value}
      onValueChange={onChange}
    />
  );
}
