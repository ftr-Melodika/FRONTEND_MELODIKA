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

// Edad mínima para tener un perfil (el backend aplica la misma regla)
export const EDAD_MINIMA = 13;
export const MENSAJE_MENOR_DE_EDAD = `Melodika es para personas de ${EDAD_MINIMA} años o más. No podés usar esta fecha de nacimiento.`;

// Fecha AAAA-MM-DD: ¿la persona cumplió EDAD_MINIMA años hasta `hoy`? (quien nació un 29/2 cumple el 1/3)
export function cumpleEdadMinima(fecha, hoy = new Date()) {
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return fecha <= `${hoy.getFullYear() - EDAD_MINIMA}-${mes}-${dia}`;
}

// Campos opcionales que se pueden borrar. Al editar solo viajan si la persona los cambió.
const CAMPOS_BORRABLES = ['avatarUrl', 'genero', 'pais'];

// Lo que se manda al editar: solo lo que cambió (vacío si no cambió nada). Así una copia vieja del perfil
// no pisa nada, un dato viejo que hoy no pasaría las validaciones no traba el resto y uno vaciado va en `quitar`, que es como el backend sabe que hay que borrarlo.
export function cambiosDePerfil(valores, iniciales) {
  const datos = datosDePerfil(valores);
  const antes = datosDePerfil(iniciales);
  const quitar = [];
  for (const campo of CAMPOS_BORRABLES) {
    const cambio = datos[campo] !== antes[campo];
    if (cambio && datos[campo] === null) quitar.push(campo);
    if (!cambio || datos[campo] === null) delete datos[campo];
  }
  for (const campo of ['nombre', 'fecha_nacimiento', 'esZurdo']) {
    if (datos[campo] === antes[campo]) delete datos[campo];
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
