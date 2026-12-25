// Archivo: src/components/leccion/practica/PracticaConDeteccion.js
// La práctica de siempre: consignas (notas o acordes) una por una, escuchando el micrófono.
// Si el mismo acorde se pide varias veces seguidas, entre una y otra un cartel pide sacar la mano del
// mástil; se cierra solo cuando la guitarra se calla (o al rato, para no quedar trabado).
// En una práctica de cambios (A, B, A, B, A) hay que hacer pasadas perfectas: ver utils/leccion/cambios.js.
// Con `soloEnsenar` (aprender una canción) cada acorde tiene que sonar bien, pero sin pasadas ni tiempos.
// Si no sale (o no hay micrófono), a los 20 s se puede pasar a la consigna siguiente.
import { useEffect, useMemo, useState } from 'react';
import { Modal, View, StyleSheet } from 'react-native';
import { PROPS_CORTINA, colorCortina } from '../../../theme/cortina';
import { PasoContenido, PasoLayout } from '../pasos/PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, BotonSaltear, TEXTO_TERMINAR } from '../pasos/BotonesPaso';
import { GuitarNeck, dedoSugerido } from '../mastil/GuitarNeck';
import { EstadoDeteccion } from './EstadoDeteccion';
import { microfonoCaido } from '../../../utils/musica/microfono/microfono';
import { useDeteccionPractica } from '../../../hooks/microfono/ejercicios/useDeteccionPractica';
import { useTrasDemora } from '../../../hooks/ui/useTrasDemora';
import { useInformarSalteo } from '../../../hooks/ui/useInformarSalteo';
import { useAutoTerminar } from '../../../hooks/ui/useAutoTerminar';
import { useVistaLeccion } from '../../../context/VistaLeccionContext';
import { cejillasDeSecuencia } from '../../../utils/musica/cejilla';
import { acordesDeContexto, agruparConsignas, repiteAcorde } from '../../../utils/musica/acordes';
import { CartelRiff } from './CartelRiff';
import { SinAcordes } from './SinAcordes';
import { AvisoCambios } from './AvisoCambios';
import { BotonRevisarCuerdas, ofrecerRevision } from '../cejilla/BotonRevisarCuerdas';
import {
  esPracticaDeCambios, crearSeguimientoCambios, registrarAcierto, registrarFallo, textoDelSeguimiento, EVENTO,
} from '../../../utils/leccion/cambios';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

const SEGUNDOS_PARA_SALTEAR = 20;
// En los cambios primero tienen que salir: "Saltear" aparece mucho más tarde
const SEGUNDOS_PARA_SALTEAR_CAMBIOS = 120;
const PASADAS_FALLADAS_PARA_SALTEAR = 5;
const MS_AVISO_CAMBIOS = 3000; // Lo que se ve el aviso de una pasada (limpia o que vuelve a empezar)
const MS_FESTEJO = 300; // Lo que se ve el acierto antes de pasar a la consigna siguiente
const MS_MINIMO_SOLTAR = 1500; // Lo mínimo que se ve el cartel de sacar la mano
const MS_MAXIMO_SOLTAR = 4000; // Si la guitarra no se calla (cuerdas al aire sonando), sigue igual

// Texto de una consigna: en una nota indica dónde pisar; en un acorde lo muestra el mástil
function describir(objetivo) {
  if (objetivo.tipo === 'acorde') return `Acorde: ${objetivo.nombre}`;
  const { cuerda, traste } = objetivo.posiciones[0];
  const donde = traste === 0 ? 'Al aire' : `Traste ${traste}  •  Dedo ${objetivo.posiciones[0].dedo ?? dedoSugerido(traste)}`;
  return `Cuerda ${cuerda}  •  ${donde}  •  Nota: ${objetivo.nombre}`;
}

function Progreso({ total, actual, completo, etiqueta = 'Consigna' }) {
  return (
    <View style={styles.progreso} accessibilityLabel={`${etiqueta} ${Math.min(actual + 1, total)} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.punto, (completo || i < actual) && styles.puntoHecho, !completo && i === actual && styles.puntoActual]} />
      ))}
    </View>
  );
}

// Sin consignas (una canción sin acordes conocidos) no hay nada que practicar: se avisa
export function PracticaConDeteccion(props) {
  if (props.secuencia.length) return <Consignas {...props} />;
  const { onBack, onFinish, finishing, permitirSaltear = true } = props;
  return <SinAcordes onBack={onBack} onFinish={onFinish} finishing={finishing} permitirSaltear={permitirSaltear} />;
}

// Recorre las consignas una por una. El micrófono queda abierto entre consigna y consigna.
// Fuera de una lección (en Canciones) no hay XP: se cambia el texto final y no se ofrece saltear.
// `onCompletar` avisa apenas se hacen todas las consignas (sin esperar el botón final).
// En la vista inmersiva de una clase (ver VistaLeccionContext) no hay botones: el mástil ocupa casi toda
// la pantalla, un cartel con el nombre dice qué tocar y, con el menú de pausa abierto, el micrófono descansa.
function Consignas({
  onBack, onFinish, finishing, secuencia, textoFinal = TEXTO_TERMINAR, permitirSaltear = true, onCompletar, textoAtras, autoTerminar = false,
  soloEnsenar = false,
}) {
  const [indice, setIndice] = useState(0);
  const [festejo, setFestejo] = useState(false);
  const [completo, setCompleto] = useState(false);
  const [soltando, setSoltando] = useState(false);
  const [vistoElCartel, setVistoElCartel] = useState(false);
  const { inmersivo, pausado } = useVistaLeccion();
  const esCambios = useMemo(() => !soloEnsenar && esPracticaDeCambios(secuencia), [secuencia, soloEnsenar]);
  const [seguimiento, setSeguimiento] = useState(crearSeguimientoCambios);
  const [avisoCambios, setAvisoCambios] = useState(null);
  const [revisando, setRevisando] = useState(false);
  const pasoElTiempo = useTrasDemora((esCambios ? SEGUNDOS_PARA_SALTEAR_CAMBIOS : SEGUNDOS_PARA_SALTEAR) * 1000);
  const puedeSaltear = pasoElTiempo || (esCambios && seguimiento.pasadasFalladas >= PASADAS_FALLADAS_PARA_SALTEAR);

  const posicion = Math.min(indice, secuencia.length - 1);
  const objetivo = secuencia[posicion];
  // En una lección de cejilla, las notas sueltas que aprieta la cejilla también la muestran
  const cejillas = useMemo(() => cejillasDeSecuencia(secuencia), [secuencia]);
  // Al tocar un acorde cuerda por cuerda, cada nota muestra el acorde entero (remarcando su cuerda)
  const contextos = useMemo(() => acordesDeContexto(secuencia), [secuencia]);
  const acordeDeLaNota = contextos[posicion];
  // Un acorde cuerda por cuerda cuenta como una sola consigna: sus cuerdas son pasos de adentro
  const consignas = useMemo(() => agruparConsignas(secuencia, contextos), [secuencia, contextos]);
  const numeroConsigna = Math.max(0, consignas.findIndex((g) => posicion >= g.desde && posicion <= g.hasta));
  const grupo = consignas[numeroConsigna];
  const pasosDelGrupo = grupo.hasta - grupo.desde + 1;
  // Con la revisión cuerda por cuerda abierta, el micrófono es de ella: esta detección descansa
  const { estado, lectura, aprobado, callado, intentosFallidos = 0, ultimoFallo = null } = useDeteccionPractica(
    objetivo, !completo && !pausado && !revisando, { seguirAlAprobar: true, esperarSilencio: soltando },
  );

  // Sin micrófono no hay forma de aprobar: el alumno no puede quedar trabado en la lección
  const sinMicrofono = microfonoCaido(estado);
  // En la vista inmersiva no hay botón: se ofrece en un cartelito y en el menú de pausa (ver LeccionScreen)
  const yaSePuedeSaltear = puedeSaltear || sinMicrofono;
  useInformarSalteo({ disponible: permitirSaltear && !completo && yaSePuedeSaltear, menuBloqueado: esCambios && !yaSePuedeSaltear });
  const varias = consignas.length > 1;

  // Cada acierto se festeja un momento y pasa a la siguiente consigna.
  // En los cambios, al cerrar una pasada que no alcanza (o con un cambio lento) se vuelve al primer acorde.
  useEffect(() => {
    if (!aprobado || completo) return undefined;
    setFestejo(true);
    const cambio = esCambios ? registrarAcierto(seguimiento, { indice, total: secuencia.length, ahora: Date.now() }) : null;
    if (cambio) {
      setSeguimiento(cambio);
      setAvisoCambios(textoDelSeguimiento(cambio));
    }
    const vuelveAEmpezar = cambio?.evento === EVENTO.PASADA || cambio?.evento === EVENTO.REINICIA;
    const espera = setTimeout(() => {
      setFestejo(false);
      if (vuelveAEmpezar) {
        // El acorde que sigue sonando no tiene que aprobar el primero de la pasada nueva
        if (secuencia[indice].nombre === secuencia[0].nombre) setSoltando(true);
        setIndice(0);
      } else if (indice + 1 >= secuencia.length) setCompleto(true);
      else {
        if (repiteAcorde(secuencia, indice)) setSoltando(true);
        setIndice(indice + 1);
      }
    }, MS_FESTEJO);
    return () => clearTimeout(espera);
  }, [aprobado]);

  // En los cambios, un intento fallido arruina la pasada: se avisa y se empieza de nuevo
  useEffect(() => {
    if (!esCambios || !intentosFallidos || festejo || completo || soltando) return;
    const cambio = registrarFallo(seguimiento);
    setSeguimiento(cambio);
    setAvisoCambios(textoDelSeguimiento(cambio));
    setIndice(0);
  }, [intentosFallidos]);

  useEffect(() => {
    if (!avisoCambios) return undefined;
    const espera = setTimeout(() => setAvisoCambios(null), MS_AVISO_CAMBIOS);
    return () => clearTimeout(espera);
  }, [avisoCambios]);

  // El cartel de sacar la mano: un mínimo a la vista y un máximo por si la guitarra no se calla
  useEffect(() => {
    if (!soltando) return undefined;
    setVistoElCartel(false);
    const minimo = setTimeout(() => setVistoElCartel(true), MS_MINIMO_SOLTAR);
    const maximo = setTimeout(() => setSoltando(false), MS_MAXIMO_SOLTAR);
    return () => {
      clearTimeout(minimo);
      clearTimeout(maximo);
    };
  }, [soltando]);
  useEffect(() => {
    if (soltando && vistoElCartel && callado) setSoltando(false);
  }, [soltando, vistoElCartel, callado]);

  useEffect(() => {
    if (completo) onCompletar?.();
  }, [completo]);

  // En la vista inmersiva no hay botón "Siguiente": al completar siempre sigue solo
  useAutoTerminar((autoTerminar || inmersivo) && completo, onFinish);

  // En un acorde cuerda por cuerda, el título es el acorde y el paso se aclara aparte
  // El grupo se cierra con el acorde entero, o solo con notas sueltas si el acorde viene en otra consigna
  const cierraConAcorde = secuencia[grupo.hasta].tipo === 'acorde';
  const cuerdasDelGrupo = pasosDelGrupo - (cierraConAcorde ? 1 : 0);
  const nombreDelGrupo = secuencia[grupo.hasta].nombreAcorde ?? secuencia[grupo.hasta].nombre;
  const enAcordePorCuerdas = pasosDelGrupo > 1 && !grupo.cambio;
  const prefijo = varias ? `Consigna ${numeroConsigna + 1} de ${consignas.length}:  ` : '';
  const nombreDelCambio = grupo.cambio?.join(' ↔ ');
  // Pasar a la consigna siguiente cuando no sale (solo al aprender una canción)
  const saltarConsigna = () => {
    setSoltando(false);
    if (grupo.hasta + 1 >= secuencia.length) setCompleto(true);
    else setIndice(grupo.hasta + 1);
  };
  const titulo = completo
    ? (varias ? `¡Hiciste las ${consignas.length} consignas!` : `¡Sonó ${secuencia[secuencia.length - 1].nombre}!`)
    : grupo.cambio
      ? `${prefijo}Cambio ${nombreDelCambio}  •  ahora tocá ${objetivo.nombre}`
      : enAcordePorCuerdas
        ? `${prefijo}Acorde: ${nombreDelGrupo}  •  ${posicion === grupo.hasta && cierraConAcorde ? 'ahora el acorde completo' : `cuerda ${posicion - grupo.desde + 1} de ${cuerdasDelGrupo}`}`
        : `${prefijo}${describir(objetivo)}`;

  const acierto = festejo || completo;
  const mastil = objetivo.tipo === 'acorde' ? (
    <GuitarNeck posiciones={objetivo.posiciones} correcto={acierto} grande={inmersivo} />
  ) : acordeDeLaNota ? (
    <GuitarNeck posiciones={acordeDeLaNota} resaltar={Number(objetivo.posiciones[0].cuerda)} correcto={acierto} grande={inmersivo} />
  ) : (
    <GuitarNeck targetNumber={objetivo.posiciones[0].traste} cuerda={objetivo.posiciones[0].cuerda} cejillas={cejillas} correcto={acierto} grande={inmersivo} />
  );

  const cartelSoltar = (
    <Modal
      visible={soltando}
      {...PROPS_CORTINA}
      animationType="fade"
    >
      <View style={styles.fondoSoltar}>
        <CartelRiff titulo="✋ Sacá la mano del mástil" texto={`Soltá el acorde y volvé a armar el ${objetivo.nombre}. Seguimos cuando la guitarra se calle.`} />
      </View>
    </Modal>
  );

  const progresoCambios = esCambios && !completo ? (
    <AvisoCambios
      pasadasLimpias={seguimiento.pasadasLimpias}
      pasadasNecesarias={seguimiento.pasadasNecesarias}
      aviso={avisoCambios}
      reinicio={seguimiento.evento === EVENTO.REINICIA}
      compacto={inmersivo}
    />
  ) : null;
  const revisarCuerdas = (
    <BotonRevisarCuerdas
      objetivo={objetivo}
      visible={!completo && !festejo && ofrecerRevision(objetivo, intentosFallidos)}
      abierto={revisando}
      onAbrir={() => setRevisando(true)}
      onCerrar={() => setRevisando(false)}
    />
  );

  if (inmersivo) {
    return (
      <PasoLayout>
        <PasoContenido style={styles.contenidoInmersivo}>
          <View style={styles.cabecera}>
            {varias && <Progreso total={consignas.length} actual={numeroConsigna} completo={completo} />}
            <View style={[styles.insignia, acierto && styles.insigniaBien]} accessibilityLabel={completo ? 'Listo' : `Tocá ${grupo.cambio ? objetivo.nombre : nombreDelGrupo}`}>
              <Text style={[styles.insigniaTexto, acierto && styles.insigniaTextoBien]} numberOfLines={1}>{completo ? '¡Listo!' : grupo.cambio ? objetivo.nombre : nombreDelGrupo}</Text>
            </View>
            {grupo.cambio && !completo && <Text style={styles.textoCambio}>Cambio {nombreDelCambio}</Text>}
            {enAcordePorCuerdas && !completo && <Progreso total={pasosDelGrupo} actual={posicion - grupo.desde} etiqueta="Paso" />}
          </View>
          {progresoCambios}
          {mastil}
          <EstadoDeteccion
            objetivo={objetivo} estado={estado} lectura={lectura} aprobado={acierto}
            intentosFallidos={intentosFallidos} ultimoFallo={ultimoFallo} compacto
          />
          {revisarCuerdas}
        </PasoContenido>
        {cartelSoltar}
      </PasoLayout>
    );
  }

  return (
    <PasoLayout>
      <PasoContenido>
        {varias && <Progreso total={consignas.length} actual={numeroConsigna} completo={completo} />}
        <Text style={styles.consigna} numberOfLines={1}>{titulo}</Text>
        {progresoCambios}
        {mastil}
        <EstadoDeteccion
          objetivo={objetivo} estado={estado} lectura={lectura} aprobado={acierto}
          intentosFallidos={intentosFallidos} ultimoFallo={ultimoFallo}
        />
        {revisarCuerdas}
      </PasoContenido>

      <BotonesPaso>
        <BotonAtras title={textoAtras} onPress={onBack} />
        {/* En una fila no entran tres botones, y "Terminar" no sirve hasta completar todas las consignas */}
        {soloEnsenar && !completo && (puedeSaltear || sinMicrofono) ? (
          <BotonPrincipal title="Siguiente →" onPress={saltarConsigna} />
        ) : permitirSaltear && !completo && (puedeSaltear || sinMicrofono) ? (
          <BotonSaltear onFinish={onFinish} finishing={finishing} />
        ) : (
          <BotonPrincipal
            title={textoFinal}
            onPress={() => onFinish()}
            loading={finishing && completo}
            disabled={!completo}
          />
        )}
      </BotonesPaso>
      {cartelSoltar}
    </PasoLayout>
  );
}

const styles = StyleSheet.create({
  consigna: { color: '#fff', fontSize: 15, fontWeight: 'bold', marginBottom: 8 },
  progreso: { flexDirection: 'row', gap: 6, marginBottom: 6 },
  contenidoInmersivo: { gap: 6 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  insignia: { minWidth: 96, paddingHorizontal: 22, paddingVertical: 6, borderRadius: 22, alignItems: 'center', backgroundColor: COLORES.violeta, borderWidth: 2.5, borderColor: '#d9dcff' },
  insigniaBien: { backgroundColor: COLORES.verde, borderColor: '#eafff0' },
  insigniaTexto: { color: '#fff', fontSize: 24, fontWeight: '800' },
  insigniaTextoBien: { color: '#10300f' },
  textoCambio: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)' },
  puntoHecho: { backgroundColor: '#2fbf5b' },
  puntoActual: { backgroundColor: '#fff' },
  fondoSoltar: { flex: 1, backgroundColor: colorCortina('rgba(0,0,0,0.55)'), justifyContent: 'center', alignItems: 'center', padding: 16 },
});
