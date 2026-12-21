// Archivo: src/utils/tutorial/pasos.js
// Los pasos del tutorial de bienvenida: qué se ilumina, qué dice el cartelito y cómo se avanza.
// Solo datos: el orden de cada recorrido lo arma recorrido.js. Se prueba en pasos.test.js.
//
// tipo: 'cartelito' (ilumina un objetivo y explica), 'cuerda' ("Tocá cualquier cuerda"), 'muestra' (la tarjeta
//   que invita a la clase de muestra) o 'fin' (tarjeta final)
// escena: dónde se dibuja el cartelito: 'inicio', 'menu', 'leccion' (la barra lateral, durante la teoría)
//   o 'practica' (la práctica de la clase), 'muestra' (la clase de muestra, sin guitarra)
// objetivo: el id del <ObjetivoTutorial> que se ilumina
// esperaToque: hay que tocar lo iluminado para seguir (el resto no responde; una manito lo señala); si no, hay
//   un botón "Siguiente"
// sinOscuro: no se oscurece ni ilumina nada: el cartelito va chico en una esquina y se ve la pantalla entera
//   (ej. para mirar cómo avanza la clase de muestra). Siempre tiene "Siguiente"; con esperaToque, además
//   la pantalla responde a los toques

export const TIPOS_PASO = { CARTELITO: 'cartelito', CUERDA: 'cuerda', MUESTRA: 'muestra', FIN: 'fin' };
export const ESCENAS = { INICIO: 'inicio', MENU: 'menu', LECCION: 'leccion', PRACTICA: 'practica', MUESTRA: 'muestra' };

// Los pasos que pasan adentro de una clase (si se sale de ella a mitad, el tutorial termina)
export function esEscenaDeClase(escena) {
  return escena === ESCENAS.LECCION || escena === ESCENAS.PRACTICA || escena === ESCENAS.MUESTRA;
}

const cartelito = (id, escena, objetivo, titulo, texto, { esperaToque = false, sinOscuro = false } = {}) => ({
  id, tipo: TIPOS_PASO.CARTELITO, escena, objetivo, titulo, texto, esperaToque, sinOscuro,
});

export const PASOS = {
  cuerda: { id: 'cuerda', tipo: TIPOS_PASO.CUERDA, escena: ESCENAS.INICIO },
  xp: cartelito('xp', ESCENAS.INICIO, 'xp', 'Tu experiencia',
    'Cada clase que terminás te suma XP. Acá ves cuántos llevás.'),
  racha: cartelito('racha', ESCENAS.INICIO, 'racha', 'Tu racha',
    'Los días seguidos que practicaste. Con tocar un ratito por día, no se corta.'),
  campana: cartelito('campana', ESCENAS.INICIO, 'campana', 'Notificaciones',
    'Acá te llegan las solicitudes de amistad.'),
  curso: cartelito('curso', ESCENAS.INICIO, 'cursoActual', 'Tus cursos',
    'Este es el curso en el que estás. Tocalo para ver sus clases.', { esperaToque: true }),
  clase: cartelito('clase', ESCENAS.INICIO, 'claseActual', 'Las clases',
    'Cada círculo es una clase. Se van abriendo a medida que avanzás.'),
  menu: cartelito('menu', ESCENAS.INICIO, 'botonMenu', 'El menú',
    'Desde acá llegás a todo lo demás. Tocalo para abrirlo.', { esperaToque: true }),
  // Adentro del menú lateral
  menuCanciones: cartelito('menuCanciones', ESCENAS.MENU, 'menuCanciones', 'Canciones',
    'Canciones para tocar con lo que vas aprendiendo.'),
  menuAfinador: cartelito('menuAfinador', ESCENAS.MENU, 'menuAfinador', 'Afinador',
    'Para afinar la guitarra cuando quieras, fuera de las clases.'),
  menuPerfil: cartelito('menuPerfil', ESCENAS.MENU, 'menuPerfil', 'Tu perfil',
    'Tu progreso, tus logros, el ranking y la configuración (ahí está el modo zurdo).'),
  menuComunidad: cartelito('menuComunidad', ESCENAS.MENU, 'menuComunidad', 'Comunidad',
    'Tus amigos, los grupos y un lugar para contarnos qué te parece la app.'),
  menuSoporte: cartelito('menuSoporte', ESCENAS.MENU, 'menuSoporte', 'Soporte',
    'Ayuda y preguntas frecuentes. Desde acá también podés volver a ver este tutorial.'),
  // Con guitarra: la primera clase de verdad ("Afiná tu guitarra")
  claseUno: cartelito('claseUno', ESCENAS.INICIO, 'claseActual', 'Tu primera clase',
    'Empezá por acá: afinar la guitarra. Tocala para entrar.', { esperaToque: true }),
  leccionConsigna: cartelito('leccionConsigna', ESCENAS.LECCION, 'instruccionLeccion', 'Qué hacer',
    'En cada paso de la clase, acá dice qué tenés que hacer. Leé la explicación y tocá «Siguiente» para pasar a afinar.'),
  afinacionCuerdas: cartelito('afinacionCuerdas', ESCENAS.PRACTICA, 'cuerdasAfinacion', 'Las cuerdas',
    'Se afinan de a una, de la 6 (la más gruesa) a la 1. La marcada es la que toca ahora.'),
  afinacionAguja: cartelito('afinacionAguja', ESCENAS.PRACTICA, 'lecturaAfinacion', 'La aguja',
    'Tocá esa cuerda al aire y girá su clavija despacio hasta que la aguja quede en el centro.'),
  // Sin guitarra (y al repasarlo): una clase de muestra donde las notas se tocan solas
  irMuestra: { id: 'irMuestra', tipo: TIPOS_PASO.MUESTRA, escena: ESCENAS.INICIO },
  muestraEmpezar: cartelito('muestraEmpezar', ESCENAS.MUESTRA, 'empezarPractica', 'Antes de practicar',
    'Antes de cada práctica ves de qué se trata. Tocá «Empezar».', { esperaToque: true }),
  muestraMastil: cartelito('muestraMastil', ESCENAS.MUESTRA, 'mastilMuestra', 'El mástil',
    'La cuerda marcada es la que tenés que tocar. Acá suenan solas; en una clase de verdad, la app te escucha.'),
  muestraVer: cartelito('muestraVer', ESCENAS.MUESTRA, null, 'Mirá cómo avanza',
    'Cuando suena la cuerda correcta, se pone verde y pasa a la siguiente.', { sinOscuro: true }),
  // "Siguiente" también pausa: la clase de muestra abre la pausa al llegar a muestraMenuPausa
  muestraPausa: cartelito('muestraPausa', ESCENAS.MUESTRA, 'zonaMuestra', 'Pausar',
    'En estas clases no hay botones: tocá cualquier parte de la pantalla para pausar.', { esperaToque: true, sinOscuro: true }),
  muestraMenuPausa: cartelito('muestraMenuPausa', ESCENAS.MUESTRA, 'menuPausa', 'En pausa',
    'Desde acá seguís, empezás de nuevo, volvés atrás o salteás la clase (sin sumar XP).'),
  // La tarjeta final se dibuja sobre cualquier pantalla (ver FinDelTutorial)
  fin: { id: 'fin', tipo: TIPOS_PASO.FIN, escena: ESCENAS.INICIO },
};
