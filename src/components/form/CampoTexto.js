// Archivo: src/components/form/CampoTexto.js
// TextInput de formulario: avisa a FormScroll cuando recibe el foco y publica lo que se escribe
// para la BarraTeclado.
import { useEffect, useId, useState } from 'react';
import { TextInput } from 'react-native';
import { avisarFoco } from './FormScroll';
import { publicarCampo, soltarCampo } from '../../utils/campoActivo';

export function CampoTexto({ value, placeholder, secureTextEntry, onFocus, onBlur, ...rest }) {
  const id = useId();
  const [enfocado, setEnfocado] = useState(false);

  useEffect(() => {
    if (enfocado) publicarCampo(id, { valor: value, placeholder, secreto: !!secureTextEntry });
  }, [enfocado, id, value, placeholder, secureTextEntry]);

  // Si el campo desaparece con el foco puesto (se cierra la ventana), la barra no queda colgada
  useEffect(() => () => soltarCampo(id), [id]);

  return (
    <TextInput
      {...rest}
      value={value}
      placeholder={placeholder}
      secureTextEntry={secureTextEntry}
      onFocus={(e) => { setEnfocado(true); avisarFoco(); onFocus?.(e); }}
      onBlur={(e) => { setEnfocado(false); soltarCampo(id); onBlur?.(e); }}
    />
  );
}
