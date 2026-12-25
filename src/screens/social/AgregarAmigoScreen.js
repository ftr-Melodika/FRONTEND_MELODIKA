// Archivo: src/screens/social/AgregarAmigoScreen.js
// Dos formas de sumar amigos: enviar una solicitud por username exacto o compartir mi link de invitación.
import { useCallback, useContext, useRef, useState } from 'react';
import { View, ScrollView, Share, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { BotonVolver } from '../../components/menu/BotonVolver';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { InputField } from '../../components/form/campos/InputField';
import { FormScroll } from '../../components/form/FormScroll';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AuthContext } from '../../context/AuthContext';
import { mensajeInvitacion } from '../../utils/social/invitaciones';
import { useServicioAmistades } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useAccion } from '../../hooks/ui/useAccion';
import { useMiInvitacion, guardarMiInvitacion, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';
import { FUENTE_TITULO } from '../../theme/fuentes';

const ERROR_COMPARTIR = 'No pudimos abrir el menú para compartir. Copiá el link y mandalo vos.';

export function AgregarAmigoScreen({ navigation }) {
  const amistadesService = useServicioAmistades();
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  const miId = perfil?.id;
  const { mostrarToast } = useAvisos();

  const [username, setUsername] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null); // { ok, texto }

  // El teclado ("enviar") y el botón pueden disparar a la vez, antes de que se vea el botón ocupado
  const enviandoRef = useRef(false);

  const consultaLink = useMiInvitacion(miId);
  useActualizarAlEnfocar(consultaLink);
  const invitacion = consultaLink.data ?? null;
  const errorCarga = mensajeError(consultaLink);
  const avisarError = useCallback((mensaje) => { if (mensaje) mostrarToast(mensaje, 'error'); }, [mostrarToast]);
  const { ocupado: regenerando, ejecutar } = useAccion(avisarError);

  const enviar = async () => {
    if (enviandoRef.current) return;
    const limpio = username.trim().replace(/^@/, '');
    if (!limpio) {
      setResultado({ ok: false, texto: 'Escribí el nombre de usuario exacto.' });
      return;
    }
    enviandoRef.current = true;
    setEnviando(true);
    setResultado(null);
    try {
      await amistadesService.enviarSolicitudPorUsername(miId, limpio);
      setResultado({ ok: true, texto: `Solicitud enviada a @${limpio}.` });
      setUsername('');
    } catch (e) {
      setResultado({ ok: false, texto: e.message });
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  };

  // Compartir manda la invitación completa (mensaje y link); "Copiar solo el link" copia solo el link
  const compartir = async () => {
    if (!invitacion?.url) return;
    try {
      await Share.share({ message: mensajeInvitacion(perfil?.nombre || 'Un músico', invitacion.url) });
    } catch {
      mostrarToast(ERROR_COMPARTIR, 'error');
    }
  };

  const copiarLink = async () => {
    if (!invitacion?.url) return;
    try {
      await Clipboard.setStringAsync(invitacion.url);
      mostrarToast('Link copiado');
    } catch {
      mostrarToast('No pudimos copiar el link. Mantenelo apretado para seleccionarlo.', 'error');
    }
  };

  const regenerar = async () => {
    const salioBien = await ejecutar(async () => guardarMiInvitacion(miId, await amistadesService.regenerarInvitacion(miId)));
    if (salioBien) mostrarToast('Generaste un link nuevo');
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader
          title="Agregar amigo"
          conVolver={false}
          right={<BotonVolver onPress={() => navigation.goBack()} />}
        />

        <View style={styles.fila}>
          <FormScroll style={styles.columna} contentContainerStyle={styles.contenido}>
            <Text style={styles.titulo}>Por nombre de usuario</Text>
            <Text style={styles.ayuda}>Escribilo exacto, sin el @.</Text>
            <InputField
              placeholder="Nombre de usuario"
              value={username}
              onChangeText={setUsername}
              onSubmitEditing={enviar}
              returnKeyType="send"
            />
            {!!resultado && <Text style={resultado.ok ? styles.ok : styles.error}>{resultado.texto}</Text>}
            <Button title="Enviar solicitud" onPress={enviar} loading={enviando} />
          </FormScroll>

          <ScrollView style={styles.columna} contentContainerStyle={styles.contenido}>
            <Text style={styles.titulo}>Mi link de invitación</Text>
            <Text style={styles.ayuda}>Quien lo abra te va a poder enviar una solicitud de amistad.</Text>
            {errorCarga ? (
              <EstadoError mensaje={errorCarga} onReintentar={() => consultaLink.refetch()} reintentando={consultaLink.isFetching} />
            ) : (
              <View style={styles.linkCaja}>
                <Text style={styles.link} selectable numberOfLines={2}>{invitacion?.url ?? 'Generando tu link...'}</Text>
              </View>
            )}
            <Button title="Compartir invitación" onPress={compartir} disabled={!invitacion?.url} />
            <Button title="Copiar solo el link" variant="secondary" onPress={copiarLink} disabled={!invitacion?.url} />
            <Button title="Generar uno nuevo" variant="secondary" onPress={regenerar} loading={regenerando} disabled={!invitacion?.url} />
            <Text style={styles.ayuda}>Al generar uno nuevo, el link anterior deja de funcionar.</Text>
          </ScrollView>
        </View>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  fila: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  contenido: { padding: 16 },
  titulo: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  ayuda: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2, marginBottom: 10 },
  linkCaja: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: 12, marginBottom: 6 },
  link: { color: '#fff', fontSize: 13 },
  ok: { color: COLORES.verde, fontSize: 14, textAlign: 'center', marginVertical: 6 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginVertical: 6 },
});
