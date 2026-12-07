// Archivo: src/components/ranking/EditarRankingModal.js
// Lo que puede hacer quien creó el ranking: a la izquierda el nombre, la privacidad y borrarlo;
// a la derecha las solicitudes para entrar y los participantes.
// Se monta solo mientras está abierto, así el formulario arranca con los datos actuales.
import { useState } from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { InputField } from '../form/campos/InputField';
import { BarraTeclado } from '../form/BarraTeclado';
import { cambiosDelRanking, MAXIMO_NOMBRE_RANKING } from '../../utils/social/ranking';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioRankings } from '../../hooks/useServicios';

const PRIVACIDAD = [
  { id: false, titulo: 'Público', ayuda: 'Cualquiera del grupo entra al aceptar.' },
  { id: true, titulo: 'Privado', ayuda: 'Vos aceptás a cada persona que quiera entrar.' },
];

export function EditarRankingModal({ ranking, miId, grupoId, onCerrar, onBorrado }) {
  const rankingsService = useServicioRankings();
  const [nombre, setNombre] = useState(ranking.nombre ?? '');
  const [esPrivado, setEsPrivado] = useState(ranking.esPrivado);
  // Qué pedido está en curso (para mostrar el indicador en ese botón y frenar los demás)
  const [enCurso, setEnCurso] = useState(null);
  // Borrar y sacar piden un segundo toque para confirmar
  const [porConfirmar, setPorConfirmar] = useState(null);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const cambios = cambiosDelRanking(ranking, nombre, esPrivado);
  const otros = ranking.participantes.filter((p) => p.id !== miId);

  const ejecutar = async (clave, accion) => {
    setEnCurso(clave);
    setError(null);
    setAviso(null);
    setPorConfirmar(null);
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

  const guardar = async () => {
    const salioBien = await ejecutar('guardar', () => rankingsService.editar(miId, grupoId, cambios));
    if (salioBien) setAviso('Cambios guardados.');
  };

  const borrar = async () => {
    const salioBien = await ejecutar('borrar', () => rankingsService.borrar(miId, grupoId));
    if (salioBien) onBorrado();
  };

  const ocupado = enCurso !== null;

  return (
    <Modal visible {...PROPS_CORTINA} animationType="fade" supportedOrientations={['landscape']} onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <View style={styles.encabezado}>
            <Text style={styles.titulo}>Editar ranking</Text>
            <Button title="Cerrar" variant="secondary" onPress={onCerrar} disabled={ocupado} style={styles.botonChico} />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

          <View style={styles.columnas}>
            <ScrollView style={styles.columna} keyboardShouldPersistTaps="handled">
              <InputField
                placeholder="Nombre del ranking (vacío: el del grupo)"
                value={nombre}
                onChangeText={setNombre}
                maxLength={MAXIMO_NOMBRE_RANKING}
                autoCapitalize="sentences"
              />
              <View style={styles.privacidad} accessibilityRole="radiogroup">
                {PRIVACIDAD.map(({ id, titulo }) => (
                  <TouchableOpacity
                    key={titulo}
                    style={[styles.opcion, esPrivado === id && styles.opcionActiva]}
                    onPress={() => setEsPrivado(id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: esPrivado === id }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.opcionTexto}>{id ? '🔒 ' : '🌐 '}{titulo}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ayuda}>{PRIVACIDAD.find((p) => p.id === esPrivado).ayuda}</Text>

              <Button title="Guardar cambios" onPress={guardar} loading={enCurso === 'guardar'} disabled={!cambios || ocupado} />
              <Button
                title={porConfirmar === 'borrar' ? 'Confirmar: borrar para todos' : 'Borrar ranking'}
                variant="danger"
                onPress={porConfirmar === 'borrar' ? borrar : () => setPorConfirmar('borrar')}
                loading={enCurso === 'borrar'}
                disabled={ocupado}
              />
            </ScrollView>

            <ScrollView style={styles.columna}>
              {ranking.solicitudes.length > 0 && (
                <>
                  <Text style={styles.subtitulo}>Quieren entrar ({ranking.solicitudes.length})</Text>
                  {ranking.solicitudes.map((s) => (
                    <View key={s.id} style={styles.fila}>
                      <Text style={styles.usuario} numberOfLines={1}>@{s.username}</Text>
                      <Button
                        title="Aceptar"
                        onPress={() => ejecutar(`aceptar-${s.id}`, () => rankingsService.aceptarSolicitud(miId, grupoId, s.id))}
                        loading={enCurso === `aceptar-${s.id}`}
                        disabled={ocupado}
                        style={styles.botonChico}
                      />
                      <Button
                        title="Rechazar"
                        variant="secondary"
                        onPress={() => ejecutar(`rechazar-${s.id}`, () => rankingsService.rechazarSolicitud(miId, grupoId, s.id))}
                        loading={enCurso === `rechazar-${s.id}`}
                        disabled={ocupado}
                        style={styles.botonChico}
                      />
                    </View>
                  ))}
                </>
              )}

              <Text style={styles.subtitulo}>Participantes</Text>
              {otros.length === 0 && <Text style={styles.ayuda}>Por ahora estás solo vos.</Text>}
              {otros.map((p) => {
                const confirmando = porConfirmar === p.id;
                return (
                  <View key={p.id} style={styles.fila}>
                    <Text style={styles.usuario} numberOfLines={1}>@{p.username}</Text>
                    <Button
                      title={confirmando ? 'Confirmar' : 'Sacar'}
                      variant="danger"
                      onPress={confirmando
                        ? () => ejecutar(`sacar-${p.id}`, () => rankingsService.sacarParticipante(miId, grupoId, p.id))
                        : () => setPorConfirmar(p.id)}
                      loading={enCurso === `sacar-${p.id}`}
                      disabled={ocupado}
                      style={styles.botonChico}
                    />
                  </View>
                );
              })}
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
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  privacidad: { flexDirection: 'row', gap: 8 },
  opcion: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  opcionActiva: { backgroundColor: 'rgba(178,140,255,0.3)', borderColor: '#b28cff' },
  opcionTexto: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 6, marginBottom: 4 },
  subtitulo: { color: '#ffd35c', fontSize: 13, fontWeight: 'bold', marginTop: 4, marginBottom: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  usuario: { flex: 1, color: '#fff', fontSize: 14 },
  botonChico: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: '#a3fba3', fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
