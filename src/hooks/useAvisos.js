// Archivo: src/hooks/useAvisos.js
// mostrarAlerta(titulo, mensaje, botones) y mostrarToast(texto, tipo) desde cualquier pantalla (ver AvisosContext)
import { useContext } from 'react';
import { AvisosContext } from '../context/AvisosContext';

export function useAvisos() {
  const avisos = useContext(AvisosContext);
  if (!avisos) throw new Error('useAvisos se usa adentro de AvisosProvider (App.js)');
  return avisos;
}
