// Archivo: src/components/tutorial/BienvenidaTutorial.js
// Las tarjetas que abren y cierran el tutorial:
// - BienvenidaTutorial: "¡Bienvenido a Melodika!" y "¿Tenés la guitarra a mano?" (o saltearlo).
// - InvitacionMuestra: sin guitarra, invita a ver la clase de muestra.
// - FinTutorial: "¡Listo!" con lo que conviene hacer después.
// - FinDelTutorial: muestra FinTutorial al llegar al último paso, sobre cualquier pantalla (va en App.js:
//   con guitarra, el tutorial termina adentro de la primera clase).
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ModalTarjeta } from '../ui/tarjetas/ModalTarjeta';
import { Button } from '../ui/Button';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { ConfirmarSalidaTutorial } from './ConfirmarSalidaTutorial';
import { TIPOS_PASO } from '../../utils/tutorial/pasos';
import { textoFinal } from '../../utils/tutorial/recorrido';
import { Text } from '../ui/Texto';

export function BienvenidaTutorial({ nombre, onConGuitarra, onSinGuitarra, onSaltear }) {
  return (
    // El botón "atrás" de Android equivale a saltearlo (se puede volver a ver desde Soporte)
    <ModalTarjeta onCerrar={onSaltear} style={styles.tarjeta}>
      <Icono nombre="guitarra" tamano={48} acento={COLORES_ICONO.violeta} />
      <Text style={styles.titulo}>{nombre ? `¡Bienvenido a Melodika, ${nombre}!` : '¡Bienvenido a Melodika!'}</Text>
      <Text style={styles.texto}>Te mostramos en un minuto cómo moverte por la app.</Text>
      <Text style={styles.pregunta}>¿Tenés la guitarra a mano?</Text>
      <View style={styles.botones}>
        <Button title="No, por ahora no" variant="secondary" onPress={onSinGuitarra} style={styles.boton} />
        <Button title="Sí, la tengo" onPress={onConGuitarra} style={styles.boton} />
      </View>
      <TouchableOpacity onPress={onSaltear} hitSlop={8} accessibilityRole="button" accessibilityLabel="Saltear el tutorial">
        <Text style={styles.saltear}>Saltear el tutorial</Text>
      </TouchableOpacity>
    </ModalTarjeta>
  );
}

// "Saltear" y el "atrás" de Android preguntan "¿Salir del tutorial?" adentro de la misma tarjeta
export function InvitacionMuestra({ onVer, onSaltear }) {
  const { confirmandoSalida } = useTutorial();
  if (confirmandoSalida) {
    return (
      <ModalTarjeta onCerrar={onSaltear} style={styles.tarjeta}>
        <ConfirmarSalidaTutorial centrado />
      </ModalTarjeta>
    );
  }
  return (
    <ModalTarjeta onCerrar={onSaltear} style={styles.tarjeta}>
      <Icono nombre="play" tamano={44} acento={COLORES_ICONO.violeta} />
      <Text style={styles.titulo}>Así es una clase</Text>
      <Text style={styles.texto}>
        Te mostramos una clase de prueba. Como no tenés la guitarra a mano, las notas suenan solas y no se guarda nada.
      </Text>
      <View style={styles.botones}>
        <Button title="Ver la clase" iconoDerecha="adelante" onPress={onVer} style={styles.boton} />
      </View>
      <TouchableOpacity onPress={onSaltear} hitSlop={8} accessibilityRole="button" accessibilityLabel="Saltear el tutorial">
        <Text style={styles.saltear}>Saltear el tutorial</Text>
      </TouchableOpacity>
    </ModalTarjeta>
  );
}

export function FinTutorial({ titulo, texto, onCerrar }) {
  return (
    <ModalTarjeta onCerrar={onCerrar} style={styles.tarjeta}>
      <Icono nombre="trofeo" tamano={48} acento={COLORES_ICONO.rayo} />
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.texto}>{texto}</Text>
      <View style={styles.botones}>
        <Button title="¡Vamos!" onPress={onCerrar} style={styles.boton} />
      </View>
    </ModalTarjeta>
  );
}

export function FinDelTutorial() {
  const { paso, variante, avanzar } = useTutorial();
  if (paso?.tipo !== TIPOS_PASO.FIN) return null;
  return <FinTutorial {...textoFinal(variante)} onCerrar={avanzar} />;
}

const styles = StyleSheet.create({
  tarjeta: { maxWidth: 480, padding: 20, alignItems: 'center', gap: 8, backgroundColor: COLORES.tarjeta },
  titulo: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  texto: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center' },
  pregunta: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginTop: 4 },
  botones: { flexDirection: 'row', gap: 12, alignSelf: 'stretch', marginTop: 4 },
  boton: { flex: 1, marginVertical: 0 },
  saltear: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textDecorationLine: 'underline', marginTop: 4 },
});
