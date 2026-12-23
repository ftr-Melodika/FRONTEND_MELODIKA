// Archivo: src/components/ui/Texto.js
// `Text` y `TextInput` de la app: son los de React Native, pero con la letra puesta sola: Lato en los
// textos y Montserrat en los títulos (los estilos con `fontFamily: FUENTE_TITULO`).
// Cada grosor es un archivo aparte, así que se traduce el `fontWeight` del estilo al archivo que
// corresponde (ver `utils/fuentePorPeso.js`) y se deja `fontWeight: 'normal'`, para que el celular no
// dibuje una negrita falsa encima del archivo que ya es negrita. Si un estilo pide otra letra a propósito
// (por ejemplo una monoespaciada), se respeta tal cual.
// En la app NUNCA se importa `Text` ni `TextInput` de 'react-native': siempre de este archivo.
import { createContext, useContext } from 'react';
import { StyleSheet, Text as TextNativo, TextInput as TextInputNativo } from 'react-native';
import { esFamiliaTitulo, fuentePorPeso, fuenteTituloPorPeso } from '../../utils/fuentePorPeso';

// Un Text adentro de otro Text hereda la letra del de afuera: si no pide grosor ni letra, no se toca, y si
// solo pide grosor, sigue con la letra (de título o de texto) del de afuera. Afuera de todo Text es null.
const LetraDeAfuera = createContext(null);
const DE_TITULO = 'titulo';
const DE_TEXTO = 'texto';

// Devuelve el estilo con la familia que va (o el mismo, si pide otra letra) y si es de título o de texto.
function conLetra(style, letraDeAfuera) {
  const plano = StyleSheet.flatten(style) || {};
  const { fontFamily, fontWeight } = plano;
  if (fontFamily !== undefined && !esFamiliaTitulo(fontFamily)) return { estilo: style, letra: DE_TEXTO };
  if (letraDeAfuera && fontFamily === undefined && fontWeight === undefined) {
    return { estilo: style, letra: letraDeAfuera };
  }
  const letra = fontFamily !== undefined ? DE_TITULO : letraDeAfuera || DE_TEXTO;
  const familia = letra === DE_TITULO ? fuenteTituloPorPeso(fontWeight) : fuentePorPeso(fontWeight);
  return { estilo: { ...plano, fontFamily: familia, fontWeight: 'normal' }, letra };
}

export function Text({ style, children, ...resto }) {
  const { estilo, letra } = conLetra(style, useContext(LetraDeAfuera));
  return (
    <TextNativo {...resto} style={estilo}>
      <LetraDeAfuera.Provider value={letra}>{children}</LetraDeAfuera.Provider>
    </TextNativo>
  );
}

export function TextInput({ style, ...resto }) {
  return <TextInputNativo {...resto} style={conLetra(style, null).estilo} />;
}

// Para saber qué campo tiene el foco (lo usa FormScroll), igual que con el de React Native
TextInput.State = TextInputNativo.State;
