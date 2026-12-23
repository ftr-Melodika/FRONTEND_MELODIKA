// Archivo: src/screens/aprender/ClaseMuestraScreen.js
// La clase de muestra del tutorial de bienvenida, para quien no tiene la guitarra a mano: se ve como una
// clase con mástil (intro, mástil a pantalla completa y menú de pausa), pero las notas suenan solas.
// No usa el micrófono, no mide el ruido y no guarda nada (ni progreso ni XP): por eso es una pantalla
// aparte y no un modo de LeccionScreen, donde el micrófono se abre en varios lugares.
// Se entra solo desde el tutorial; al terminarlo o saltearlo, se vuelve a Inicio.
import { useContext, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { IntroPractica } from '../../components/leccion/practica/IntroPractica';
import { MenuPausa } from '../../components/leccion/ventanas/MenuPausa';
import { GuitarNeck } from '../../components/leccion/mastil/GuitarNeck';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { ObjetivoTutorial } from '../../components/tutorial/ObjetivoTutorial';
import { AuthContext } from '../../context/AuthContext';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { useTutorialEnLeccion } from '../../hooks/tutorial/useTutorialEnLeccion';
import { useDeteccionSimulada } from '../../hooks/tutorial/useDeteccionSimulada';
import { olvidarConsejoPausa } from '../../hooks/tutorial/useConsejoPausa';
import { CLASE_MUESTRA } from '../../data/claseMuestra';
import { ESCENAS, TIPOS_PASO } from '../../utils/tutorial/pasos';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

const { titulo, instruccion, notas } = CLASE_MUESTRA;
const PASOS_ANTES_DE_VER = ['muestraEmpezar', 'muestraMastil'];

export function ClaseMuestraScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const enfocada = useIsFocused();
  const { perfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  const tutorial = useTutorial();
  const [empezada, setEmpezada] = useState(false);
  const [pausado, setPausado] = useState(false);
  useTutorialEnLeccion(); // "Atrás" pregunta si salir del tutorial

  // Acá ya se explica la pausa: el consejo de la primera clase con mástil no hace falta
  useEffect(() => {
    if (perfilId) olvidarConsejoPausa(perfilId);
  }, [perfilId]);

  // Fuera del tutorial (terminado, salteado o abierta de otra forma) no hay nada que mostrar
  const enMuestra = tutorial.paso?.escena === ESCENAS.MUESTRA || tutorial.paso?.tipo === TIPOS_PASO.FIN;
  useEffect(() => {
    if (enfocada && !enMuestra) navigation.goBack();
  }, [enfocada, enMuestra, navigation]);

  // "Siguiente" en el cartelito de la pausa también pausa: al llegar al paso del menú de pausa, se abre
  const enMenuPausa = tutorial.paso?.id === 'muestraMenuPausa';
  useEffect(() => {
    if (enMenuPausa) setPausado(true);
  }, [enMenuPausa]);

  // Mientras se explica el mástil la clase espera quieta: arranca recién en el paso de mirarla ("Mirá cómo avanza")
  const esperandoParaVer = PASOS_ANTES_DE_VER.includes(tutorial.paso?.id);
  const { indice, sonando, reiniciar } = useDeteccionSimulada(notas.length, empezada && !pausado && !esperandoParaVer);
  const nota = notas[indice];

  const empezar = () => {
    setEmpezada(true);
    tutorial.tocar('empezarPractica');
  };
  const pausar = () => {
    setPausado(true);
    tutorial.tocar('zonaMuestra');
  };
  const margenes = { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) };

  if (!empezada) {
    return (
      <Background>
        <View style={[styles.contenedor, margenes]}>
          <IntroPractica titulo={titulo} instruccion={instruccion} sinXp onEmpezar={empezar} onVolver={tutorial.pedirSalir} />
        </View>
        <CapaTutorial escena={ESCENAS.MUESTRA} />
      </Background>
    );
  }

  return (
    <Background>
      {/* Como en una clase de verdad: tocar cualquier parte abre la pausa */}
      <ObjetivoTutorial id="zonaMuestra" style={styles.zona}>
        <Pressable style={[styles.inmersivo, margenes]} onPress={pausar} accessibilityLabel="Pausar la clase de muestra">
          <View style={styles.cabecera} pointerEvents="none">
            <Text style={styles.titulo} numberOfLines={1}>{titulo}</Text>
            <Text style={styles.instruccion} numberOfLines={2}>{instruccion}</Text>
          </View>
          <View style={styles.centro} pointerEvents="none">
            <View style={[styles.insignia, sonando && styles.insigniaBien]}>
              <Text style={[styles.insigniaTexto, sonando && styles.insigniaTextoBien]}>{nota.nombre}</Text>
            </View>
            <ObjetivoTutorial id="mastilMuestra">
              <GuitarNeck targetNumber={0} cuerda={nota.cuerda} correcto={sonando} grande />
            </ObjetivoTutorial>
            <Text style={styles.estado}>
              {sonando ? `¡Sonó la cuerda ${nota.cuerda}!` : `Tocá la cuerda ${nota.cuerda} al aire…`}
            </Text>
          </View>
          <View style={[styles.pistaPausa, { right: Math.max(insets.right, 15) }]} pointerEvents="none">
            <View style={styles.barraPausa} />
            <View style={styles.barraPausa} />
          </View>
        </Pressable>
      </ObjetivoTutorial>
      {pausado ? (
        <MenuPausa
          onReanudar={() => setPausado(false)}
          onReiniciar={() => {
            reiniciar();
            setPausado(false);
          }}
          onVolver={tutorial.pedirSalir}
          onSaltear={tutorial.pedirSalir}
        />
      ) : null}
      <CapaTutorial escena={ESCENAS.MUESTRA} />
    </Background>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 15 },
  zona: { flex: 1 },
  inmersivo: { flex: 1, paddingVertical: 10 },
  cabecera: { alignItems: 'center', paddingHorizontal: 40, gap: 2 },
  titulo: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  instruccion: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 6 },
  insignia: { minWidth: 96, paddingHorizontal: 22, paddingVertical: 6, borderRadius: 22, alignItems: 'center', backgroundColor: COLORES.violeta, borderWidth: 2.5, borderColor: '#d9dcff' },
  insigniaBien: { backgroundColor: COLORES.verde, borderColor: '#eafff0' },
  insigniaTexto: { color: '#fff', fontSize: 24, fontWeight: '800' },
  insigniaTextoBien: { color: '#10300f' },
  estado: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '600' },
  pistaPausa: { position: 'absolute', top: 14, flexDirection: 'row', gap: 3, opacity: 0.35 },
  barraPausa: { width: 4, height: 14, borderRadius: 2, backgroundColor: '#fff' },
});
