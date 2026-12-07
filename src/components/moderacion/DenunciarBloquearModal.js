// Archivo: src/components/moderacion/DenunciarBloquearModal.js
// A la izquierda, denunciar (el mensaje desde el que se abrió o, si no, a la persona);
// a la derecha, bloquear o desbloquear. Se monta solo mientras está abierta, así arranca limpia.
import { useState } from 'react';
import { Modal, View, Text, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { BarraTeclado } from '../form/BarraTeclado';
import { FormularioDenuncia } from './FormularioDenuncia';
import { useServicioModeracion } from '../../hooks/useServicios';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { FUENTE_TITULO } from '../../theme/fuentes';

// perfil: { id, nombre, username }. mensaje: { id, contenido } o null (entonces no hace falta grupoId)
export function DenunciarBloquearModal({ miId, grupoId, perfil, mensaje, bloqueado: bloqueadoInicial, onCerrar, onBloqueado, onDesbloqueado }) {
  const moderacionService = useServicioModeracion();
  const [bloqueado, setBloqueado] = useState(!!bloqueadoInicial);
  const [denunciado, setDenunciado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  // Qué pedido está en curso: 'denunciar' | 'bloquear'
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
    } catch (e) {
      setError(e.message);
    } finally {
      setEnCurso(null);
    }
  };

  const denunciar = (motivo, detalle) => ejecutar('denunciar', async () => {
    if (mensaje) await moderacionService.denunciarMensaje(miId, grupoId, mensaje.id, motivo, detalle);
    else await moderacionService.denunciarPerfil(miId, perfil.id, motivo, detalle);
    setDenunciado(true);
    setAviso('Gracias por avisar. Vamos a revisar la denuncia.');
  });

  const bloquear = () => ejecutar('bloquear', async () => {
    await moderacionService.bloquear(miId, perfil.id);
    setBloqueado(true);
    setConfirmando(false);
    setAviso(`Bloqueaste a ${nombre}.`);
    onBloqueado?.(perfil.id);
  });

  const desbloquear = () => ejecutar('bloquear', async () => {
    await moderacionService.desbloquear(miId, perfil.id);
    setBloqueado(false);
    setAviso(`Desbloqueaste a ${nombre}.`);
    onDesbloqueado?.(perfil.id);
  });

  return (
    <Modal visible {...PROPS_CORTINA} animationType="fade" supportedOrientations={['landscape']} onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <View style={styles.encabezado}>
            <Text style={styles.titulo} numberOfLines={1}>{nombre}</Text>
            <Button title="Cerrar" variant="secondary" onPress={onCerrar} disabled={ocupado} style={styles.cerrar} />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

          <View style={styles.columnas}>
            <ScrollView style={styles.columna} keyboardShouldPersistTaps="handled">
              <Text style={styles.subtitulo}>{mensaje ? 'Denunciar este mensaje' : 'Denunciar a esta persona'}</Text>
              {!!mensaje && <Text style={styles.citado} numberOfLines={2}>“{mensaje.contenido}”</Text>}
              {denunciado
                ? <Text style={styles.ayuda}>Denuncia enviada.</Text>
                : <FormularioDenuncia enviando={enCurso === 'denunciar'} ocupado={ocupado} onEnviar={denunciar} />}
            </ScrollView>

            <ScrollView style={styles.columna}>
              <Text style={styles.subtitulo}>{bloqueado ? 'Bloqueado' : 'Bloquear'}</Text>
              {bloqueado ? (
                <>
                  <Text style={styles.ayuda}>Podés desbloquear a {nombre} cuando quieras. La amistad no vuelve sola.</Text>
                  <Button title="Desbloquear" variant="secondary" onPress={desbloquear} loading={enCurso === 'bloquear'} disabled={ocupado} />
                </>
              ) : (
                <>
                  <Text style={styles.ayuda}>
                    Vale para toda tu cuenta: no vas a ver sus mensajes, se corta la amistad y se borran las solicitudes. No le avisamos.
                  </Text>
                  <Button
                    title={confirmando ? 'Confirmar bloqueo' : 'Bloquear'}
                    variant="danger"
                    onPress={confirmando ? bloquear : () => setConfirmando(true)}
                    loading={enCurso === 'bloquear'}
                    disabled={ocupado}
                  />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </View>
      <BarraTeclado />
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colorCortina('rgba(8,8,12,0.7)'), alignItems: 'center', justifyContent: 'center', padding: 20 },
  tarjeta: { width: '100%', maxWidth: 700, height: '100%', maxHeight: 420, backgroundColor: '#111122', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#b28cff' },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  titulo: { flex: 1, color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  cerrar: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  subtitulo: { color: '#ffd35c', fontSize: 13, fontWeight: 'bold', marginTop: 4, marginBottom: 6 },
  citado: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontStyle: 'italic', marginBottom: 8 },
  ayuda: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 8 },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: '#a3fba3', fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
