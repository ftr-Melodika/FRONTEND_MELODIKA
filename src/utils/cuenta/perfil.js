// Archivo: src/utils/cuenta/perfil.js
// Qué mandar al guardar un perfil editado: solo lo que cambió. Así un dato viejo que hoy no pasaría
// las validaciones (por ejemplo, un nombre guardado antes del filtro de palabras) no traba el resto.

// Campos opcionales que el backend borra solo si vienen en `quitar` (un null no los borra)
const CAMPOS_QUE_SE_QUITAN = ['pais', 'avatarUrl', 'genero'];

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

// actual: el perfil guardado (como lo deja normalizarPerfil).
// formulario: { nombre, fechaNacimiento, pais, avatarUrl, genero, esZurdo }.
// Devuelve el body para el PUT (con los nombres del backend) o null si no cambió nada.
export function cambiosDelPerfil(actual, formulario) {
  const cambios = {};
  const quitar = [];

  // Nombre y fecha son obligatorios: vacíos no se mandan (la pantalla ya avisa que faltan)
  const nombre = texto(formulario.nombre);
  if (nombre && nombre !== texto(actual.nombre)) cambios.nombre = nombre;

  const fecha = texto(formulario.fechaNacimiento);
  if (fecha && fecha !== texto(actual.fechaNacimiento)) cambios.fecha_nacimiento = fecha;

  for (const campo of CAMPOS_QUE_SE_QUITAN) {
    const nuevo = texto(formulario[campo]);
    if (nuevo === texto(actual[campo])) continue;
    if (nuevo) cambios[campo] = nuevo;
    else quitar.push(campo);
  }

  if (typeof formulario.esZurdo === 'boolean' && formulario.esZurdo !== (actual.esZurdo === true)) {
    cambios.esZurdo = formulario.esZurdo;
  }

  if (quitar.length > 0) cambios.quitar = quitar;
  return Object.keys(cambios).length > 0 ? cambios : null;
}
