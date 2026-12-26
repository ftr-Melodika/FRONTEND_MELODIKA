// Archivo: src/screens/cuenta/TerminosScreen.js
// "Antes de empezar": aceptar los términos para poder usar la app (ver AppNavigator). Si no se pudo saber
// si ya los había aceptado, muestra el error con "Reintentar". Siempre se puede cerrar sesión.
import { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { PantallaTarjeta } from '../../components/ui/tarjetas/PantallaTarjeta';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { CasillaTerminos } from '../../components/form/CasillaTerminos';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Texto';
import { AuthContext } from '../../context/AuthContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { ESTADOS_TERMINOS } from '../../utils/cuenta/terminos';

// terminos: lo que devuelve useTerminos()
export function TerminosScreen({ terminos }) {
  const { logout } = useContext(AuthContext);
  const [marcada, setMarcada] = useState(false);

  return (
    <PantallaTarjeta>
      <Text style={styles.titulo}>Antes de empezar</Text>
      {terminos.estado === ESTADOS_TERMINOS.ERROR ? (
        <EstadoError mensaje={terminos.mensajeError} onReintentar={() => terminos.reintentar()} />
      ) : (
        <>
          <Text style={styles.texto}>Para usar Melodika tenés que aceptar los términos y condiciones.</Text>
          <CasillaTerminos marcada={marcada} onCambiar={setMarcada} />
          <Button title="Aceptar" onPress={terminos.aceptar} loading={terminos.aceptando} disabled={!marcada} />
        </>
      )}
      <Button title="Cerrar sesión" variant="link" onPress={logout} style={styles.salir} />
    </PantallaTarjeta>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 10, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  texto: { color: '#fff', fontSize: 15, textAlign: 'center', marginBottom: 14 },
  salir: { alignSelf: 'center', marginTop: 8 },
});
