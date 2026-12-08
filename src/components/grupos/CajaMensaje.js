// Archivo: src/components/grupos/CajaMensaje.js
// Donde se escribe el mensaje. El texto vive acá: así cada tecla no redibuja la lista de mensajes.
import { useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Keyboard, Platform } from 'react-native';
import { Button } from '../ui/Button';
import { textoTrasEnviar } from '../../utils/social/mensajesChat';
import { useAlturaTeclado } from '../../hooks/ui/useAlturaTeclado';

const MAXIMO_CARACTERES = 1000;

// onEnviar(contenido) devuelve true si se envió. Si falla, el texto queda para reintentar.
// Sin permiso para enviar se muestra el aviso (lo escrito se conserva por si vuelve el permiso).
export function CajaMensaje({ puedeEnviar, onEnviar }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const envio = useRef(null); // { enviado, soloAgrego } mientras hay un mensaje en camino
  const alturaTeclado = useAlturaTeclado();

  const escribir = (nuevo) => {
    if (envio.current && !nuevo.startsWith(envio.current.enviado)) envio.current.soloAgrego = false;
    setTexto(nuevo);
  };

  const enviar = async () => {
    const contenido = texto.trim();
    if (!contenido || envio.current) return;
    const actualEnvio = { enviado: texto, soloAgrego: true };
    envio.current = actualEnvio;
    setEnviando(true);
    const salioBien = await onEnviar(contenido);
    envio.current = null;
    setEnviando(false);
    // Lo que se escribió mientras se enviaba no se borra
    if (salioBien) setTexto((actual) => textoTrasEnviar(actual, actualEnvio.enviado, actualEnvio.soloAgrego));
  };

  if (!puedeEnviar) return <Text style={styles.soloAdmins}>En este grupo solo los admins pueden enviar mensajes.</Text>;

  return (
    <View style={styles.redactor}>
      <TextInput
        style={styles.entrada}
        placeholder="Escribí un mensaje..."
        placeholderTextColor="rgba(255, 255, 255, 0.7)"
        value={texto}
        onChangeText={escribir}
        maxLength={MAXIMO_CARACTERES}
        multiline
      />
      {Platform.OS === 'ios' && alturaTeclado > 0 ? (
        <Button title="Listo" variant="link" onPress={Keyboard.dismiss} style={styles.botonListo} />
      ) : null}
      <Button title="Enviar" onPress={enviar} loading={enviando} disabled={!texto.trim()} style={styles.botonEnviar} />
    </View>
  );
}

const styles = StyleSheet.create({
  soloAdmins: { color: 'rgba(255,255,255,0.75)', fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  redactor: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 },
  entrada: { flex: 1, minHeight: 44, maxHeight: 100, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 15 },
  botonListo: { width: 'auto', minHeight: 40, marginVertical: 0 },
  botonEnviar: { width: 100, minHeight: 44, paddingVertical: 8, marginVertical: 0 },
});
