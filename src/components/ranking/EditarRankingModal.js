// Archivo: src/components/ranking/EditarRankingModal.js
// Lo que puede hacer quien creó el ranking: a la izquierda el nombre, la privacidad y borrarlo;
// a la derecha las solicitudes para entrar y los participantes.
// Se monta solo mientras está abierto, así el formulario arranca con los datos actuales.
// `onActualizar()` vuelve a pedir el ranking y termina cuando llega.
import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { BotonConfirmar } from '../ui/BotonConfirmar';
import { Pestanas } from '../ui/Pestanas';
import { ModalPanel } from '../ui/tarjetas/ModalTarjeta';
import { InputField } from '../form/campos/InputField';
import { FormScroll } from '../form/FormScroll';
import { cambiosDelRanking, MAXIMO_NOMBRE_RANKING } from '../../utils/social/ranking';
import { useServicioRankings } from '../../hooks/useServicios';
import { useAccion } from '../../hooks/ui/useAccion';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const PRIVACIDAD = [
  { id: false, titulo: 'Público', ayuda: 'Cualquiera del grupo entra al aceptar.' },
  { id: true, titulo: 'Privado', ayuda: 'Vos aceptás a cada persona que quiera entrar.' },
];

export function EditarRankingModal({ ranking, miId, grupoId, onActualizar, onCerrar, onBorrado }) {
  const rankingsService = useServicioRankings();
  const [nombre, setNombre] = useState(ranking.nombre ?? '');
  const [esPrivado, setEsPrivado] = useState(ranking.esPrivado);
  // Qué pedido está en curso (para mostrar el indicador en ese botón y frenar los demás)
  const { ocupado, enCurso, error, ejecutar: ejecutarAccion } = useAccion();
  // Borrar y sacar piden un segundo toque para confirmar
  const [porConfirmar, setPorConfirmar] = useState(null);
  const [aviso, setAviso] = useState(null);

  const cambios = cambiosDelRanking(ranking, nombre, esPrivado);
  const otros = ranking.participantes.filter((p) => p.id !== miId);

  // Hasta que llega el ranking nuevo los botones siguen ocupados: si no, se podría repetir la acción
  const ejecutar = (clave, accion, { actualizar = true } = {}) => {
    setAviso(null);
    setPorConfirmar(null);
    return ejecutarAccion(async () => {
      await accion();
      if (actualizar) await onActualizar();
    }, { clave });
  };

  const guardar = async () => {
    const salioBien = await ejecutar('guardar', () => rankingsService.editar(miId, grupoId, cambios));
    if (salioBien) setAviso('Cambios guardados.');
  };

  const borrar = async () => {
    const salioBien = await ejecutar('borrar', () => rankingsService.borrar(miId, grupoId), { actualizar: false });
    if (salioBien) onBorrado();
  };

  return (
    <ModalPanel titulo="Editar ranking" onCerrar={onCerrar} ocupado={ocupado}>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

      <View style={styles.columnas}>
        <FormScroll style={styles.columna}>
          <InputField
            placeholder="Nombre del ranking (vacío: el del grupo)"
            value={nombre}
            onChangeText={setNombre}
            maxLength={MAXIMO_NOMBRE_RANKING}
            autoCapitalize="sentences"
          />
          <Pestanas
            rol="radio"
            opciones={PRIVACIDAD.map(({ id, titulo }) => ({ id, titulo: `${id ? '🔒' : '🌐'} ${titulo}` }))}
            activa={esPrivado}
            onElegir={setEsPrivado}
            style={styles.privacidad}
          />
          <Text style={styles.ayuda}>{PRIVACIDAD.find((p) => p.id === esPrivado).ayuda}</Text>

          <Button title="Guardar cambios" onPress={guardar} loading={enCurso === 'guardar'} disabled={!cambios || ocupado} />
          <BotonConfirmar
            titulo="Borrar ranking"
            tituloConfirmar="Confirmar: borrar para todos"
            confirmando={porConfirmar === 'borrar'}
            onPedir={() => setPorConfirmar('borrar')}
            onConfirmar={borrar}
            loading={enCurso === 'borrar'}
            disabled={ocupado}
          />
        </FormScroll>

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
          {otros.map((p) => (
            <View key={p.id} style={styles.fila}>
              <Text style={styles.usuario} numberOfLines={1}>@{p.username}</Text>
              <BotonConfirmar
                titulo="Sacar"
                tituloConfirmar="Confirmar"
                confirmando={porConfirmar === p.id}
                onPedir={() => setPorConfirmar(p.id)}
                onConfirmar={() => ejecutar(`sacar-${p.id}`, () => rankingsService.sacarParticipante(miId, grupoId, p.id))}
                loading={enCurso === `sacar-${p.id}`}
                disabled={ocupado}
                style={styles.botonChico}
              />
            </View>
          ))}
        </ScrollView>
      </View>
    </ModalPanel>
  );
}

const styles = StyleSheet.create({
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columna: { flex: 1 },
  privacidad: { marginBottom: 0 },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 6, marginBottom: 4 },
  subtitulo: { color: COLORES.amarillo, fontSize: 13, fontWeight: 'bold', marginTop: 4, marginBottom: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  usuario: { flex: 1, color: '#fff', fontSize: 14 },
  botonChico: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: COLORES.verde, fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
