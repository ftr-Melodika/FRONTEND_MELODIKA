// Archivo: src/hooks/cuenta/useFormularioPerfil.js
// Estado del formulario de perfil (ver components/form/FormularioPerfil).
import { useCallback, useState } from 'react';
import { valoresInicialesPerfil } from '../../utils/formularioPerfil';

// perfil: el que se está editando; sin él, el formulario arranca vacío
export function useFormularioPerfil(perfil) {
  const [valores, setValores] = useState(() => valoresInicialesPerfil(perfil));
  const cambiar = useCallback((campo, valor) => setValores((actual) => ({ ...actual, [campo]: valor })), []);
  return { valores, cambiar };
}
