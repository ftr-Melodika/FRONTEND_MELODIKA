// Archivo: src/utils/formularioPerfil.js
// Los datos del formulario de perfil, compartidos entre crear y editar.

// Valores con los que arranca el formulario. Sin perfil (al crear), todo vacío.
export function valoresInicialesPerfil(perfil) {
  return {
    nombre: perfil?.nombre || '',
    username: perfil?.username || '',
    fechaNacimiento: perfil?.fechaNacimiento || '', // AAAA-MM-DD
    pais: perfil?.pais || '',
    fotoUrl: perfil?.avatarUrl || '',
    genero: perfil?.genero || '',
    esZurdo: perfil?.esZurdo === true,
  };
}

// Campos opcionales que se pueden borrar. Al editar solo viajan si la persona los cambió.
const CAMPOS_BORRABLES = ['avatarUrl', 'genero', 'pais'];

// Lo que se manda al editar. Un campo borrable sin tocar no viaja (así una copia vieja del perfil no
// pisa nada) y uno vaciado va en `quitar`, que es como el backend sabe que hay que borrarlo.
export function cambiosDePerfil(valores, iniciales) {
  const datos = datosDePerfil(valores);
  const antes = datosDePerfil(iniciales);
  const quitar = [];
  for (const campo of CAMPOS_BORRABLES) {
    const cambio = datos[campo] !== antes[campo];
    if (cambio && datos[campo] === null) quitar.push(campo);
    if (!cambio || datos[campo] === null) delete datos[campo];
  }
  return quitar.length ? { ...datos, quitar } : datos;
}

// Los campos que mandan al backend tanto crear como editar (crear suma username; editar, la privacidad)
export function datosDePerfil({ nombre, fechaNacimiento, pais, fotoUrl, genero, esZurdo }) {
  return {
    nombre: nombre.trim(),
    fecha_nacimiento: fechaNacimiento,
    pais: pais.trim() || null,
    avatarUrl: fotoUrl.trim() || null,
    genero: genero || null,
    esZurdo,
  };
}
