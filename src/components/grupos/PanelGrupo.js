// Archivo: src/components/grupos/PanelGrupo.js
// Columna derecha del chat de un grupo: pestañas de miembros y ranking,
// y el botón de salir del grupo.
import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { EstadoError } from '../avisos/EstadoError';
import { SIN_RANKING, SOLICITUD_ENVIADA } from '../../utils/social/mensajesChat';
import { esAdmin, grupoLleno, permisosEnGrupo, MAXIMO_INTEGRANTES_GRUPO } from '../../utils/social/grupos';

const ERROR_RANKING = 'No pudimos cargar el ranking.';

const PESTANAS = [
  { id: 'miembros', titulo: 'Miembros' },
  { id: 'ranking', titulo: 'Ranking' },
];

export function PanelGrupo({
  grupo, miId, ranking, rankingFallo, cargandoRanking, onReintentarRanking, accionRanking, confirmandoSalida, saliendo,
  onAbrirPerfil, onAdministrar, onAgregarAmigos, onModerar, onVerRanking, onAceptarRanking, onInvitarRanking, onPedirSalir, onConfirmarSalir,
}) {
  const [pestana, setPestana] = useState('miembros');
  const permisos = permisosEnGrupo(grupo);
  const lleno = grupoLleno(grupo);
  // Sin respuesta del servidor no se sabe si hay ranking: no se invita a crear uno que quizás ya existe
  const sinDatosRanking = ranking === SIN_RANKING;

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
          <Text style={styles.miembrosTitulo}>Miembros ({grupo.totalMiembros ?? 0})</Text>
          <FlatList
            style={styles.flex}
            data={grupo.miembros || []}
            keyExtractor={(m) => String(m.id)}
            // Va dentro de la lista para no sacarle alto: en horizontal sobra poco
            ListHeaderComponent={
              permisos.admin || permisos.agregar ? (
                <Button
                  title={lleno ? `Grupo completo (${MAXIMO_INTEGRANTES_GRUPO})` : 'Agregar amigos'}
                  onPress={onAgregarAmigos}
                  disabled={lleno}
                  style={styles.botonAgregar}
                />
              ) : null
            }
            renderItem={({ item }) => (
              <View style={styles.miembro}>
                <TouchableOpacity style={styles.flex} onPress={() => onAbrirPerfil(item.id)} activeOpacity={0.7}>
                  <Text style={styles.miembroNombre} numberOfLines={1}>
                    {item.nombre}{item.id === miId ? ' (vos)' : ''}{esAdmin(item) ? <Text style={styles.admin}>  Admin</Text> : null}
                  </Text>
                  <Text style={styles.miembroUsuario} numberOfLines={1}>@{item.username}{item.bloqueado ? ' · Bloqueado' : ''}</Text>
                </TouchableOpacity>
                {item.id !== miId && (
                  <TouchableOpacity onPress={() => onModerar(item)} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Denunciar o bloquear a ${item.nombre}`}>
                    <Text style={styles.opciones}>⋯</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          />
          {permisos.algo ? (
            <Button
              title={grupo.esAdmin ? 'Administrar grupo' : 'Editar grupo'}
              onPress={onAdministrar}
              style={styles.botonSalir}
            />
          ) : null}
        </>
      )}

      {pestana === 'ranking' && sinDatosRanking && (
        rankingFallo ? (
          <EstadoError mensaje={ERROR_RANKING} onReintentar={onReintentarRanking} reintentando={cargandoRanking} style={styles.errorRanking} />
        ) : (
          <Text style={[styles.rankingAyuda, styles.flex]}>Cargando el ranking...</Text>
        )
      )}

      {pestana === 'ranking' && !sinDatosRanking && (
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
  errorRanking: { flex: 1, justifyContent: 'center', paddingHorizontal: 0 },
  rankingAyuda: { color: 'rgba(255,255,255,0.75)', fontSize: 12, textAlign: 'center', marginVertical: 6 },
  puesto: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  puestoMio: { backgroundColor: 'rgba(178,140,255,0.15)', borderRadius: 6 },
  puestoNumero: { color: '#fff', fontSize: 12, fontWeight: 'bold', width: 26 },
  puestoNombre: { color: '#fff', fontSize: 12, flex: 1 },
  puestoXp: { color: '#a3fba3', fontSize: 12, fontWeight: 'bold' },
  columnaMiembros: { width: '30%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  miembrosTitulo: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  opciones: { color: 'rgba(255,255,255,0.75)', fontSize: 18, fontWeight: 'bold', paddingHorizontal: 4 },
  miembro: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  miembroNombre: { color: '#fff', fontSize: 13, fontWeight: '600' },
  admin: { color: '#ffd35c', fontSize: 11, fontWeight: 'bold' },
  miembroUsuario: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  botonAgregar: { minHeight: 40, paddingVertical: 6, marginVertical: 0, marginBottom: 4 },
  botonSalir: { minHeight: 40, paddingVertical: 6, marginVertical: 0, marginTop: 8 },
});
