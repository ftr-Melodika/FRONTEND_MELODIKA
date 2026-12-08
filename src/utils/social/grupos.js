// Lógica pura de la administración de grupos. Se prueba en grupos.test.js.

export const MINIMO_NOMBRE_GRUPO = 3;
export const MAXIMO_NOMBRE_GRUPO = 50;
export const MAXIMO_DESCRIPCION_GRUPO = 200;
export const MAXIMO_INTEGRANTES_GRUPO = 50; // El backend rechaza (409) lo que pase de este total

export const grupoLleno = (grupo) => (grupo?.totalMiembros ?? 0) >= MAXIMO_INTEGRANTES_GRUPO;

export const esAdmin = (miembro) => miembro?.rol === 'admin';

// Qué puede hacer el perfil en este grupo, según lo que dice el backend
export function permisosEnGrupo(grupo) {
  const admin = !!grupo?.esAdmin;
  const editar = grupo?.puedeEditar ?? admin;
  const agregar = grupo?.puedeAgregar ?? admin;
  return { admin, editar, agregar, enviar: grupo?.puedeEnviar !== false, algo: admin || editar || agregar };
}

// Lo que hay que mandar al editar: solo lo que cambió, o null si no cambió nada.
// fotoUrl: data URI, o '' para quitarla (va como null).
export function cambiosDelGrupo(actual, nombre, descripcion, fotoUrl = actual.fotoUrl) {
  const cambios = {};
  const nombreLimpio = nombre.trim();
  const descripcionLimpia = descripcion.trim();
  if (nombreLimpio !== (actual.nombre ?? '')) cambios.nombre = nombreLimpio;
  if (descripcionLimpia !== (actual.descripcion ?? '')) cambios.descripcion = descripcionLimpia;
  if ((fotoUrl || '') !== (actual.fotoUrl || '')) cambios.fotoUrl = fotoUrl || null;
  return Object.keys(cambios).length > 0 ? cambios : null;
}

// A quién se le muestran botones: ni a uno mismo (para irse está "Salir del grupo") ni a quien creó
// el grupo mientras siga siendo admin (el backend no deja tocarlo).
export const sePuedeGestionar = (miembro, miId) => miembro.id !== miId && !(miembro.esCreador && esAdmin(miembro));

// Los amigos que todavía no están en el grupo
export function amigosParaAgregar(amigos, miembros) {
  const dentro = new Set((miembros || []).map((m) => m.id));
  return (amigos || []).filter((amigo) => !dentro.has(amigo?.perfil?.id));
}
