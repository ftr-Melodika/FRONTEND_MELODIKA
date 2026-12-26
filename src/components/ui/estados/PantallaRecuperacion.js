// Archivo: src/components/ui/estados/PantallaRecuperacion.js
// Red de seguridad de toda la app: si algo falla al dibujar una pantalla, en vez de quedar en blanco o
// cerrarse, muestra este aviso con "Reintentar" (que vuelve a armar la app desde cero; la sesión queda).
// Va por fuera de todos los contextos (ver App.js), así que no puede usar ninguno.
// No atrapa los errores de un botón o de un pedido al servidor: esos los maneja cada pantalla.
import { Component } from 'react';
import { View, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Button } from '../Button';
import { Text } from '../Texto';
import { FUENTE_TITULO } from '../../../theme/fuentes';

export class PantallaRecuperacion extends Component {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  componentDidCatch(error, info) {
    console.log('La app se rompió:', error, info?.componentStack);
    // Si se rompió al abrir, la pantalla de inicio todavía estaría tapando este aviso
    SplashScreen.hideAsync().catch(() => {});
  }

  reintentar = () => this.setState({ fallo: false });

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <View style={styles.contenedor} accessibilityLiveRegion="polite">
        <Text style={styles.titulo}>Algo se rompió</Text>
        <Text style={styles.mensaje}>Tuvimos un problema al mostrar esta pantalla. Probá de nuevo.</Text>
        <Button title="Reintentar" onPress={this.reintentar} style={styles.boton} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, backgroundColor: '#4f54c8' },
  titulo: { color: '#fff', fontSize: 24, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  mensaje: { color: '#fff', fontSize: 15, textAlign: 'center' },
  boton: { width: 200 },
});
