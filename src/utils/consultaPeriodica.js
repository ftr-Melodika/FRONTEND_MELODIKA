// Archivo: src/utils/consultaPeriodica.js
// Repite una consulta esperando siempre a que termine la anterior: con internet lento no se apilan pedidos.

// consultar(vigente): vigente() es false si mientras se esperaba se frenó la repetición (descartar la respuesta).
// yaMismo: hace la primera consulta sin esperar. Devuelve la función que la frena.
export function consultarEncadenado(consultar, ms, { yaMismo = false, programar = setTimeout, desprogramar = clearTimeout } = {}) {
  let activa = true;
  let espera = null;
  const vigente = () => activa;
  const ciclo = async () => {
    try {
      await consultar(vigente);
    } catch {
      // Cada consulta avisa sus propios errores: acá solo se evita que se corte la repetición
    }
    if (activa) espera = programar(ciclo, ms);
  };
  if (yaMismo) ciclo();
  else espera = programar(ciclo, ms);
  return () => {
    activa = false;
    desprogramar(espera);
  };
}
