// Archivo: src/components/grupos/DenunciarBloquearModal.js
// Se abre desde un mensaje del chat o desde un miembro del grupo.
// A la izquierda, denunciar el mensaje (solo si se abrió desde un mensaje); a la derecha, bloquear o desbloquear.
// Se monta solo mientras está abierto, así arranca siempre limpio.
import { useState } from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../Button';
import { InputField } from '../InputField';
import { moderacionService } from '../../services/moderacionService';
import { MOTIVOS_DENUNCIA, MAXIMO_DETALLE_DENUNCIA } from '../../utils/moderacion';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { FUENTE_TITULO } from '../../theme/fuentes';

// perfil: { id, nombre, username }. mensaje: { id, contenido } o null. bloqueado: si ya lo bloqueé.
export function DenunciarBloquearModal({ miId, grupoId, perfil, mensaje, bloqueado, onCerrar, onBloqueado, onDesbloqueado }) {
  const [motivo, setMotivo] = useState(null);
  const [detalle, setDetalle] = useState('');
  const [tambienBloquear, setTambienBloquear] = useState(true);
  const [denunciado, setDenunciado] = useState(false);
  const [confirmandoBloqueo, setConfirmandoBloqueo] = useState(false);
  // Qué pedido está en curso: 'denunciar' | 'bloquear' | 'desbloquear'
  const [enCurso, setEnCurso] = useState(null);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const nombre = perfil.nombre || `@${perfil.username}`;
  const ocupado = enCurso !== null;

  const ejecutar = async (clave, accion) => {
    setEnCurso(clave);
    setError(null);
    setAviso(null);
    try {
      await accion();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setEnCurso(null);
    }
  };

  const denunciar = () => ejecutar('denunciar', async () => {
    await moderacionService.denunciarMensaje(miId, grupoId, mensaje.id, motivo, detalle.trim());
    setDenunciado(true);
    if (tambienBloquear && !bloqueado) {
      await moderacionService.bloquear(miId, perfil.id);
      setAviso(`Gracias por avisar. Vamos a revisar el mensaje. Ya no vas a ver los mensajes de ${nombre}.`);
      onBloqueado(perfil.id);
    } else {
      setAviso('Gracias por avisar. Vamos a revisar el mensaje.');
    }
  });

  const bloquear = () => ejecutar('bloquear', async () => {
    await moderacionService.bloquear(miId, perfil.id);
    setConfirmandoBloqueo(false);
    setAviso(`Bloqueaste a ${nombre}. Ya no vas a ver sus mensajes.`);
    onBloqueado(perfil.id);
  });

  const desbloquear = () => ejecutar('desbloquear', async () => {
    await moderacionService.desbloquear(miId, perfil.id);
    setAviso(`Desbloqueaste a ${nombre}. Vas a volver a ver sus mensajes.`);
    onDesbloqueado(perfil.id);
  });

  return (
    <Modal visible {...PROPS_CORTINA} animationType="fade" supportedOrientations={['landscape']} onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <View style={styles.encabezado}>
            <Text style={styles.titulo} numberOfLines={1}>{nombre}</Text>
            <Button title="Cerrar" variant="secondary" onPress={onCerrar} disabled={ocupado} style={styles.botonChico} />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

          <View style={styles.columnas}>
            {!!mensaje && (
              <ScrollView style={styles.columna} keyboardShouldPersistTaps="handled">
                <Text style={styles.subtitulo}>Denunciar este mensaje</Text>
                <Text style={styles.citado} numberOfLines={3}>“{mensaje.contenido}”</Text>
                {denunciado ? (
                  <Text style={styles.ayuda}>Denuncia enviada. El equipo de Melodika la va a revisar.</Text>
                ) : (
                  <>
                    <View style={styles.motivos} accessibilityRole="radiogroup">
                      {MOTIVOS_DENUNCIA.map(({ id, titulo }) => (
                        <TouchableOpacity
                          key={id}
                          style={[styles.motivo, motivo === id && styles.motivoActivo]}
                          onPress={() => setMotivo(id)}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: motivo === id }}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.motivoTexto}>{titulo}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <InputField
                      placeholder="Contanos más (opcional)"
                      value={detalle}
                      onChangeText={setDetalle}
                      maxLength={MAXIMO_DETALLE_DENUNCIA}
                      autoCapitalize="sentences"
                      autoCorrect
                    />
                    {!bloqueado && (
                      <TouchableOpacity
                        style={styles.casilla}
                        onPress={() => setTambienBloquear((v) => !v)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: tambienBloquear }}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.casillaMarca}>{tambienBloquear ? '☑' : '☐'}</Text>
                        <Text style={styles.casillaTexto}>Bloquear también a {nombre}</Text>
                      </TouchableOpacity>
                    )}
                    <Button
                      title="Enviar denuncia"
                      variant="danger"
                      onPress={denunciar}
                      loading={enCurso === 'denunciar'}
                      disabled={!motivo || ocupado}
                    />
                  </>
                )}
              </ScrollView>
            )}

            <ScrollView style={styles.columna}>
              <Text style={styles.subtitulo}>{bloqueado ? 'Bloqueado' : 'Bloquear'}</Text>
              {bloqueado ? (
                <>
                  <Text style={styles.ayuda}>No ves los mensajes de {nombre} en los chats. Si lo desbloqueás, vuelven a aparecer.</Text>
                  <Button title="Desbloquear" variant="secondary" onPress={desbloquear} loading={enCurso === 'desbloquear'} disabled={ocupado} />
                </>
              ) : (
                <>
                  <Text style={styles.ayuda}>
                    Vas a dejar de ver sus mensajes en todos los grupos. No le avisamos. Podés desbloquearlo cuando quieras.
                  </Text>
                  <Button
                    title={confirmandoBloqueo ? `Confirmar: bloquear a ${nombre}` : 'Bloquear'}
                    variant="danger"
                    onPress={confirmandoBloqueo ? bloquear : () => setConfirmandoBloqueo(true)}
                    loading={enCurso === 'bloquear'}
                    disabled={ocupado}
                  />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colorCortina('rgba(8,8,12,0.7)'), alignItems: 'center', justifyContent: 'center', padding: 20 },
  tarjeta: { width: '100%', maxWidth: 700, height: '100%', maxHeight: 420, backgroundColor: '#111122', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#b28cff' },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  titulo: { flex: 1, color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  subtitulo: { color: '#ffd35c', fontSize: 13, fontWeight: 'bold', marginTop: 4, marginBottom: 4 },
  citado: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontStyle: 'italic', marginBottom: 8 },
  motivos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  motivo: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  motivoActivo: { backgroundColor: 'rgba(255,179,189,0.25)', borderColor: '#ffb3bd' },
  motivoTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  casilla: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  casillaMarca: { color: '#ffb3bd', fontSize: 18 },
  casillaTexto: { color: '#fff', fontSize: 13, flex: 1 },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2, marginBottom: 6 },
  botonChico: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: '#a3fba3', fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
