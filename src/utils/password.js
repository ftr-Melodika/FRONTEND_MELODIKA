// Lo mismo que exige el backend al crear una cuenta o cambiar la contraseña
// (BACKEND_MELODIKA/src/helpers/validadores.js): mayúscula es solo A-Z y "especial" es cualquier cosa
// que no sea a-z, A-Z o 0-9 (una ñ o una letra con tilde cuentan como especial, no como mayúscula)
export const REQUISITOS_PASSWORD = 'La contraseña debe tener al menos 6 caracteres, una mayúscula y un caracter especial (por ejemplo ! ? @ # $ . -).';

const LARGO_MINIMO = 6;
const MAYUSCULA = /[A-Z]/;
const ESPECIAL = /[^a-zA-Z0-9]/;

export function passwordValida(password) {
  if (typeof password !== 'string') return false;
  return password.length >= LARGO_MINIMO && MAYUSCULA.test(password) && ESPECIAL.test(password);
}
