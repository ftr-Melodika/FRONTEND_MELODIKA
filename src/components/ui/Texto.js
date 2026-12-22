// Archivo: src/components/ui/Texto.js
// `Text` y `TextInput` de la app: son los de React Native, pero con la letra Montserrat puesta sola.
// Cada grosor de Montserrat es un archivo aparte, así que se traduce el `fontWeight` del estilo al archivo
// que corresponde (ver `utils/fuentePorPeso.js`) y se deja `fontWeight: 'normal'`, para que el celular no
// dibuje una negrita falsa encima del archivo que ya es negrita. Si un estilo pide otra letra a propósito
// (por ejemplo una monoespaciada), se respeta tal cual.
// En la app NUNCA se importa `Text` ni `TextInput` de 'react-native': siempre de este archivo.
import { createContext, useContext } from 'react';
import { StyleSheet, Text as TextNativo, TextInput as TextInputNativo } from 'react-native';
import { esFamiliaMontserrat, fuentePorPeso } from '../../utils/fuentePorPeso';

// Un Text adentro de otro Text hereda la letra del de afuera: si no pide grosor ni letra, no se toca.
const DentroDeTexto = createContext(false);

// Devuelve el estilo con la familia de Montserrat que va, o el mismo estilo si pide otra letra.
function conMontserrat(style, anidado) {
  const plano = StyleSheet.flatten(style) || {};
  const { fontFamily, fontWeight } = plano;
  const familiaPropia = fontFamily !== undefined && !esFamiliaMontserrat(fontFamily);
  if (familiaPropia) return style;
  if (anidado && fontFamily === undefined && fontWeight === undefined) return style;
  // Sin grosor, una familia de Montserrat ya dice cuál es (ej. `FUENTE_TITULO` sola es negrita)
  const familia = fontWeight === undefined && fontFamily !== undefined ? fontFamily : fuentePorPeso(fontWeight);
  return { ...plano, fontFamily: familia, fontWeight: 'normal' };
}

export function Text({ style, children, ...resto }) {
  const anidado = useContext(DentroDeTexto);
  return (
    <TextNativo {...resto} style={conMontserrat(style, anidado)}>
      {anidado ? children : <DentroDeTexto.Provider value>{children}</DentroDeTexto.Provider>}
    </TextNativo>
  );
}

export function TextInput({ style, ...resto }) {
  return <TextInputNativo {...resto} style={conMontserrat(style, false)} />;
}

// Para saber qué campo tiene el foco (lo usa FormScroll), igual que con el de React Native
TextInput.State = TextInputNativo.State;
