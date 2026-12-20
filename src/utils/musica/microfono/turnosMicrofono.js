// Archivo: src/utils/musica/microfono/turnosMicrofono.js
// Ordena las aperturas y cierres de un mismo micrófono. Abrirlo tarda: si se pausa y reanuda muy
// rápido, el cierre de la apertura vieja podía apagar la nueva y dejar "escuchando" sin micrófono.
// Acá cada apertura espera a que la anterior termine (y se cierre, si ya no se quiere).
// Es lógica pura: se prueba en turnosMicrofono.test.js.

// `abrir` puede ser asíncrono. `cerrar` apaga en el acto y puede devolver una promesa con lo que falta
// terminar: la próxima apertura la espera. Devuelve una función que pide un turno:
// { listo: Promise<boolean> (true si quedó abierto para este turno), soltar() }
export function crearTurnos(abrir, cerrar) {
  let fila = Promise.resolve();
  return () => {
    let soltado = false;
    let abierto = false;
    const listo = fila.then(async () => {
      if (soltado) return false;
      await abrir();
      if (soltado) {
        await cerrar();
        return false;
      }
      abierto = true;
      return true;
    });
    // Una apertura que falla no traba a las siguientes
    fila = listo.catch(() => {});
    return {
      listo,
      soltar() {
        soltado = true;
        if (!abierto) return;
        abierto = false;
        fila = Promise.all([fila, cerrar()]).catch(() => {});
      },
    };
  };
}
