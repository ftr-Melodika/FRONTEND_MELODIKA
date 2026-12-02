// Archivo: src/components/grupos/PanelGrupo.js
// Columna derecha del chat de un grupo: pestañas de miembros (con el código si es privado) y ranking,
// y el botón de salir del grupo.
import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../Button';
import { SOLICITUD_ENVIADA } from '../../utils/mensajesChat';

const PESTANAS = [
  { id: 'miembros', titulo: 'Miembros' },
  { id: 'ranking', titulo: 'Ranking' },
];

export function PanelGrupo({
  grupo, miId, ranking, accionRanking, confirmandoSalida, saliendo,
  onAbrirPerfil, onVerRanking, onAceptarRanking, onInvitarRanking, onPedirSalir, onConfirmarSalir,
}) {
  const [pestana, setPestana] = useState('miembros');

  return (
    <View style={styles.columnaMiembros}>
      <View style={styles.pestanas}>
        {PESTANAS.map(({ id, titulo }) => (
          <TouchableOpacity
            key={id}
            style={[styles.pestana, pestana === id && styles.pestanaActiva]}
            onPress={() => setPestana(id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: pestana === id }}
            activeOpacity={0.8}
          >
            <Text style={styles.pestanaTexto}>{titulo}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {pestana === 'miembros' && (
        <>
          {grupo.esPrivado && !!grupo.codigo && (
            <View style={styles.codigoCaja}>
              <Text style={styles.codigoEtiqueta}>🔒 Código para invitar</Text>
              <Text style={styles.codigo} selectable>{grupo.codigo}</Text>
            </View>
          )}
          <Text style={styles.miembrosTitulo}>Miembros ({grupo.totalMiembros ?? 0})</Text>
          <FlatList
            style={styles.flex}
            data={grupo.miembros || []}
            keyExtractor={(m) => String(m.id)}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.miembro} onPress={() => onAbrirPerfil(item.id)} activeOpacity={0.7}>
                <Text style={styles.miembroNombre} numberOfLines={1}>{item.nombre}{item.id === miId ? ' (vos)' : ''}</Text>
                <Text style={styles.miembroUsuario} numberOfLines={1}>@{item.username}</Text>
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {pestana === 'ranking' && (
        <>
          {!ranking.activo && (
            <Text style={styles.rankingAyuda}>Todavía no hay ranking. Invitá al grupo: cada uno entra al aceptar.</Text>
          )}
          {ranking.activo && !ranking.unido && (
            <Text style={styles.rankingAyuda}>
              {ranking.solicitudPendiente ? SOLICITUD_ENVIADA : 'El grupo tiene un ranking. Aceptá para competir por XP.'}
            </Text>
          )}
          {ranking.activo && (
            <FlatList
              style={styles.flex}
              data={ranking.participantes}
              keyExtractor={(p) => String(p.id)}
              ListEmptyComponent={<Text style={styles.rankingAyuda}>Nadie aceptó todavía.</Text>}
              renderItem={({ item }) => (
                <View style={[styles.puesto, item.id === miId && styles.puestoMio]}>
                  <Text style={styles.puestoNumero}>#{item.posicion}</Text>
                  <Text style={styles.puestoNombre} numberOfLines={1}>@{item.username}{item.id === miId ? ' (vos)' : ''}</Text>
                  <Text style={styles.puestoXp}>{item.xp ?? 0} XP</Text>
                </View>
              )}
            />
          )}
          {ranking.unido ? (
            <Button title="Ver ranking completo" variant="secondary" onPress={onVerRanking} style={styles.botonSalir} />
          ) : ranking.activo ? (
            !ranking.solicitudPendiente && (
              <Button title="Aceptar y entrar" onPress={onAceptarRanking} loading={accionRanking} style={styles.botonSalir} />
            )
          ) : (
            <Button title="Invitar a ranking" onPress={onInvitarRanking} loading={accionRanking} style={styles.botonSalir} />
          )}
        </>
      )}

      {confirmandoSalida ? (
        <Button title="Confirmar salida" variant="danger" onPress={onConfirmarSalir} loading={saliendo} style={styles.botonSalir} />
      ) : (
        <Button title="Salir del grupo" variant="secondary" onPress={onPedirSalir} style={styles.botonSalir} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pestanas: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  pestana: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  pestanaActiva: { backgroundColor: 'rgba(178,140,255,0.3)', borderColor: '#b28cff' },
  pestanaTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  codigoCaja: { alignItems: 'center', padding: 8, marginBottom: 8, borderRadius: 10, backgroundColor: 'rgba(163,251,163,0.1)', borderWidth: 1, borderColor: 'rgba(163,251,163,0.5)' },
  codigoEtiqueta: { color: 'rgba(255,255,255,0.8)', fontSize: 11 },
  codigo: { color: '#a3fba3', fontSize: 18, fontWeight: 'bold', letterSpacing: 2, marginTop: 2 },
  rankingAyuda: { color: 'rgba(255,255,255,0.75)', fontSize: 12, textAlign: 'center', marginVertical: 6 },
  puesto: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  puestoMio: { backgroundColor: 'rgba(178,140,255,0.15)', borderRadius: 6 },
  puestoNumero: { color: '#fff', fontSize: 12, fontWeight: 'bold', width: 26 },
  puestoNombre: { color: '#fff', fontSize: 12, flex: 1 },
  puestoXp: { color: '#a3fba3', fontSize: 12, fontWeight: 'bold' },
  columnaMiembros: { width: '30%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  miembrosTitulo: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  miembro: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  miembroNombre: { color: '#fff', fontSize: 13, fontWeight: '600' },
  miembroUsuario: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  botonSalir: { minHeight: 40, paddingVertical: 6, marginVertical: 0, marginTop: 8 },
});
