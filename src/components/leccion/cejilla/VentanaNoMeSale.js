// Archivo: src/components/leccion/cejilla/VentanaNoMeSale.js
// La ventana de las clases de cejilla (practica.noMeSale), en dos etapas:
// - 'pregunta': al terminar la práctica, "¿Te salió la cejilla?" con "Me salió" y "No me salió".
// - 'opciones': al tocar "No me sale" (o "No me salió"), seguir con la siguiente clase y volver después,
//   o seguir intentando.
// Solo muestra y avisa qué se eligió: qué hace cada opción lo decide LeccionScreen.
import { StyleSheet } from 'react-native';
import { ModalTarjeta } from '../../ui/tarjetas/ModalTarjeta';
import { Button } from '../../ui/Button';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

const TEXTOS = {
  pregunta: {
    titulo: '¿Te salió la cejilla?',
    texto: 'Contanos cómo te fue: si sonaron todas las cuerdas, seguimos.',
  },
  opciones: {
    titulo: 'Tranqui, la cejilla cuesta',
    texto: 'A todos les lleva tiempo. Podés seguir con la siguiente clase y volver a esta después, o seguir intentando ahora.',
  },
};

// `etapa`: 'pregunta' u 'opciones'. El botón "atrás" de Android equivale a seguir intentando.
export function VentanaNoMeSale({ etapa, onMeSalio, onNoMeSalio, onSeguirDespues, onSeguirIntentando }) {
  const { titulo, texto } = TEXTOS[etapa] ?? TEXTOS.opciones;
  return (
    <ModalTarjeta onCerrar={onSeguirIntentando} style={styles.tarjeta}>
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.texto}>{texto}</Text>
      {etapa === 'pregunta' ? (
        <>
          <Button title="Me salió" icono="check" onPress={onMeSalio} style={styles.principal} />
          <Button title="No me salió" variant="secondary" onPress={onNoMeSalio} />
        </>
      ) : (
        <>
          <Button title="Seguir con la siguiente clase y volver después" icono="adelante" onPress={onSeguirDespues} style={styles.principal} textStyle={styles.textoLargo} />
          <Button title="Seguir intentando" variant="secondary" onPress={onSeguirIntentando} />
        </>
      )}
    </ModalTarjeta>
  );
}

const styles = StyleSheet.create({
  tarjeta: { maxWidth: 480, paddingVertical: 18, paddingHorizontal: 22 },
  titulo: { color: '#fff', fontSize: 22, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  texto: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center', marginTop: 6, marginBottom: 4 },
  principal: { backgroundColor: COLORES.violeta },
  textoLargo: { fontSize: 15 },
});
