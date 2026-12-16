// Archivo: src/data/generos.js
// Opciones de género del perfil (crear y editar). El backend valida estos textos exactos
// (y sigue aceptando "No binario" de perfiles viejos).
export const OPCIONES_GENERO = [
  { label: 'Masculino', value: 'Masculino' },
  { label: 'Femenino', value: 'Femenino' },
  { label: 'Otros/Prefiero no decir', value: 'Otros/Prefiero no decir' },
  // Vacío: al editar, borra el género guardado (va en `quitar`); al crear, no se manda.
  { label: 'Sin especificar', value: '' },
];
