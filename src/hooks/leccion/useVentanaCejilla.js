// Archivo: src/hooks/leccion/useVentanaCejilla.js
// Clases de cejilla (practica.noMeSale): la ventana de "¿Te salió?" / "No me sale".
import { useState } from 'react';

// `terminar` es handleTerminar (useCierreLeccion); `cerrarPausa` cierra el menú de pausa
export function useVentanaCejilla({ leccion, terminar, cerrarPausa }) {
  // { etapa, terminada } (terminada = ya se completó la práctica) e `intento`: "Seguir intentando" la
  // empieza desde la primera consigna
  const [ventanaCejilla, setVentanaCejilla] = useState(null);
  const [intento, setIntento] = useState(0);
  const esCejilla = leccion.practica?.noMeSale === true;

  // En las clases de cejilla, terminar la práctica primero pregunta si salió (un saltear sigue directo)
  const alTerminarPractica = (opciones) => {
    if (!esCejilla || opciones?.omitida) return terminar(opciones);
    cerrarPausa();
    setVentanaCejilla((abierta) => (abierta ? { ...abierta, terminada: true } : { etapa: 'pregunta', terminada: true }));
    return undefined;
  };
  const cerrarVentanaYTerminar = (opciones) => {
    setVentanaCejilla(null);
    terminar(opciones);
  };
  const seguirIntentando = () => {
    if (ventanaCejilla?.terminada) setIntento((n) => n + 1);
    setVentanaCejilla(null);
  };
  const irAOpciones = () => setVentanaCejilla((abierta) => ({ ...abierta, etapa: 'opciones' }));
  const abrirOpciones = () => setVentanaCejilla({ etapa: 'opciones', terminada: false });

  return { esCejilla, ventanaCejilla, intento, alTerminarPractica, cerrarVentanaYTerminar, seguirIntentando, irAOpciones, abrirOpciones };
}
