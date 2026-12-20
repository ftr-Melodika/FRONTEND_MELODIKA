// Archivo: src/utils/musica/microfono/ruidoAmbiente.js
// El ruido del lugar que ya se midió, guardado solo en memoria mientras la app esté abierta:
// no va al disco ni a ningún servidor. Si se cierra la app, la próxima vez se mide de nuevo.
// La medición vence: a los 5 minutos sin renovarse o si la app estuvo más de un minuto en segundo
// plano (el lugar pudo cambiar). Lo escriben useRuidoAmbiente (cuando el alumno no está tocando) y
// la medición previa a un ejercicio (ver medicionPrevia.js); lo leen los detectores de las prácticas.
// Es lógica pura: se prueba en ruidoAmbiente.test.js.
export const MS_VIGENCIA_RUIDO = 5 * 60 * 1000;
export const MS_SEGUNDO_PLANO_VENCE = 60 * 1000;

let medido = null;
let medidoEn = 0;
let salioEn = null; // Cuándo se fue a segundo plano (null: está en primer plano)
let validoDesde = 0; // Lo escuchado antes de una ausencia larga ya no sirve

// null si no hay medición o si venció
export function ruidoMedido(ahora = Date.now()) {
  if (medido && ahora - medidoEn >= MS_VIGENCIA_RUIDO) medido = null;
  return medido;
}

// `escuchadoEn`: cuándo se escuchó el audio de esa medición (puede guardarse más tarde)
export function guardarRuido(ruido, escuchadoEn = Date.now()) {
  if (ruido && (escuchadoEn < validoDesde || (medido && escuchadoEn < medidoEn))) return;
  medido = ruido || null;
  medidoEn = escuchadoEn;
}

export function salirDePrimerPlano(ahora = Date.now()) {
  // En iOS pasa primero por 'inactive' y después por 'background': cuenta desde que se fue
  if (salioEn === null) salioEn = ahora;
}

export function volverAPrimerPlano(ahora = Date.now()) {
  if (salioEn !== null && ahora - salioEn > MS_SEGUNDO_PLANO_VENCE) {
    medido = null;
    validoDesde = ahora;
  }
  salioEn = null;
}
