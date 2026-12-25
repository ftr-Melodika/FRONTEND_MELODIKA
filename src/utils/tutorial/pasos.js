// Archivo: src/utils/tutorial/pasos.js
// Los pasos del tutorial de bienvenida: qué se ilumina, qué dice el cartelito y cómo se avanza.
// Solo datos: el orden de cada recorrido lo arma recorrido.js. Se prueba en pasos.test.js.
//
// tipo: 'cartelito' (ilumina un objetivo y explica), 'cuerda' ("Tocá cualquier cuerda"), 'muestra' (la tarjeta
//   que invita a la clase de muestra) o 'fin' (tarjeta final)
// escena: dónde se dibuja el cartelito: 'inicio' (el resumen), 'cursos' (la lista y el mapa de cursos), 'menu',
//   'leccion' (la barra lateral, durante la teoría) o 'practica' (la práctica de la clase), 'muestra' (la clase
//   de muestra, sin guitarra)
// objetivo: el id del <ObjetivoTutorial> que se ilumina
// esperaToque: hay que tocar lo iluminado para seguir (el resto no responde; una manito lo señala); si no, hay
//   un botón "Siguiente"
// sinOscuro: no se oscurece ni ilumina nada: el cartelito va chico en una esquina y se ve la pantalla entera
//   (ej. para mirar cómo avanza la clase de muestra). Siempre tiene "Siguiente"; con esperaToque, además
//   la pantalla responde a los toques
// omitirSiFalta: si lo que se ilumina no aparece (falló la carga, no hay curso), el paso se saltea en vez de
//   mostrarse centrado
// llevaA: las escenas a las que lleva tocar lo iluminado; si el paso se saltea, también se saltean los pasos
//   siguientes que son de esas escenas (ver omitirPaso en recorrido.js)

export const TIPOS_PASO = { CARTELITO: 'cartelito', CUERDA: 'cuerda', MUESTRA: 'muestra', FIN: 'fin' };
export const ESCENAS = { INICIO: 'inicio', CURSOS: 'cursos', MENU: 'menu', LECCION: 'leccion', PRACTICA: 'practica', MUESTRA: 'muestra' };

// Los pasos que pasan adentro de una clase (si se sale de ella a mitad, el tutorial termina)
export function esEscenaDeClase(escena) {
  return escena === ESCENAS.LECCION || escena === ESCENAS.PRACTICA || escena === ESCENAS.MUESTRA;
}

const cartelito = (id, escena, objetivo, titulo, texto, { esperaToque = false, sinOscuro = false, omitirSiFalta = false, llevaA = [] } = {}) => ({
  id, tipo: TIPOS_PASO.CARTELITO, escena, objetivo, titulo, texto, esperaToque, sinOscuro, omitirSiFalta, llevaA,
});

export const PASOS = {
  cuerda: { id: 'cuerda', tipo: TIPOS_PASO.CUERDA, escena: ESCENAS.INICIO },
  xp: cartelito('xp', ESCENAS.INICIO, 'xp', 'Tu experiencia',
    'Cada clase que terminás te suma XP. Acá ves cuántos llevás.'),
  racha: cartelito('racha', ESCENAS.INICIO, 'racha', 'Tu racha',
    'Los días seguidos que practicaste. Con tocar un ratito por día, no se corta.'),
  campana: cartelito('campana', ESCENAS.INICIO, 'campana', 'Notificaciones',
    'Solicitudes de amistad, mensajes de tus grupos y clases pendientes.'),
  seguirAprendiendo: cartelito('seguirAprendiendo', ESCENAS.INICIO, 'tarjetaSeguir', 'Seguir aprendiendo',
    'Acá ves el curso en el que estás y cuánto llevás. «Seguir» te lleva a tu próxima clase y «Ver cursos», a todos los cursos.',
    { omitirSiFalta: true }),
  avances: cartelito('avances', ESCENAS.INICIO, 'tarjetasAvances', 'Tus avances',
    'Tus logros, tu progreso y el ranking de un vistazo. Tocá cada tarjeta para ver más.'),
  comunidad: cartelito('comunidad', ESCENAS.INICIO, 'columnaSocial', 'Comunidad y amigos',
    'Acá aparecen tus grupos con el último mensaje (un puntito rosa avisa si hay uno nuevo) y tus solicitudes de amistad. Para sumar amigos o crear grupos, entrá a «Comunidad» en el menú.'),
  menu: cartelito('menu', ESCENAS.INICIO, 'botonMenu', 'El menú',
    'Desde acá llegás a todo lo demás. Tocalo para abrirlo.', { esperaToque: true }),
  // Adentro del menú lateral, en el orden en que aparece
  menuPerfil: cartelito('menuPerfil', ESCENAS.MENU, 'menuPerfil', 'Tu perfil',
    'Tocá tu foto para ver tu perfil: ahí editás tus datos (también el modo zurdo), ajustás tu cuenta y cambiás de perfil.'),
  menuInicio: cartelito('menuInicio', ESCENAS.MENU, 'menuInicio', 'Inicio',
    'Tu resumen: el curso en el que estás, tus avances y tus grupos.'),
  menuCursos: cartelito('menuCursos', ESCENAS.MENU, 'menuCursos', 'Cursos',
    'Todos los cursos y el mapa de clases de cada uno.'),
  menuAvances: cartelito('menuAvances', ESCENAS.MENU, 'menuAvances', 'Mis avances',
    'Se abre para mostrarte tres cosas: tus logros y recompensas, tu progreso y el ranking.'),
  menuCanciones: cartelito('menuCanciones', ESCENAS.MENU, 'menuCanciones', 'Canciones',
    'Canciones para tocar con lo que vas aprendiendo.'),
  menuAfinador: cartelito('menuAfinador', ESCENAS.MENU, 'menuAfinador', 'Afinador',
    'Para afinar la guitarra cuando quieras, fuera de las clases.'),
  menuComunidad: cartelito('menuComunidad', ESCENAS.MENU, 'menuComunidad', 'Comunidad',
    'Tus amigos, los grupos y un lugar para contarnos qué te parece la app.'),
  menuSoporte: cartelito('menuSoporte', ESCENAS.MENU, 'menuSoporte', 'Soporte',
    'Ayuda y preguntas frecuentes. Desde acá también podés volver a ver este tutorial.'),
  // Sin guitarra: de Inicio a la lista de cursos y a las clases del curso
  verCursos: cartelito('verCursos', ESCENAS.INICIO, 'botonVerCursos', 'Los cursos',
    'Tocá «Ver cursos» para ver todos los cursos que hay.',
    { esperaToque: true, omitirSiFalta: true, llevaA: [ESCENAS.CURSOS] }),
  curso: cartelito('curso', ESCENAS.CURSOS, 'cursoActual', 'Tus cursos',
    'Este es el curso en el que estás. Tocalo para ver sus clases.', { esperaToque: true }),
  clase: cartelito('clase', ESCENAS.CURSOS, 'claseActual', 'Las clases',
    'Cada círculo es una clase. Se van abriendo a medida que avanzás.'),
  // Con guitarra: la primera clase de verdad ("Afiná tu guitarra"), a la que se llega con «Seguir» de Inicio
  seguirTocar: cartelito('seguirTocar', ESCENAS.INICIO, 'botonSeguir', 'Tu primera clase',
    'Tocá «Seguir» para ir a las clases de tu curso.',
    { esperaToque: true, omitirSiFalta: true, llevaA: [ESCENAS.CURSOS, ESCENAS.LECCION, ESCENAS.PRACTICA] }),
  claseUno: cartelito('claseUno', ESCENAS.CURSOS, 'claseActual', 'Tu primera clase',
    'Cada círculo es una clase. Empezá por acá: afinar la guitarra. Tocala para entrar.', { esperaToque: true }),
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
