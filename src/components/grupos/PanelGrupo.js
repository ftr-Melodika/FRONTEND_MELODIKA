// Archivo: src/components/grupos/PanelGrupo.js
// Columna derecha del chat de un grupo: pestañas de miembros y ranking,
// y el botón de salir del grupo.
import { useState } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { BotonConfirmar } from '../ui/BotonConfirmar';
import { Pestanas } from '../ui/Pestanas';
import { PanelRanking } from './PanelRanking';
import { esAdmin, grupoLleno, permisosEnGrupo, MAXIMO_INTEGRANTES_GRUPO } from '../../utils/social/grupos';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const PESTANAS = [
  { id: 'miembros', titulo: 'Miembros' },
  { id: 'ranking', titulo: 'Ranking' },
];

export function PanelGrupo({
  grupo, miId, ranking, errorRanking, accionRanking, confirmandoSalida, saliendo,
  onAbrirPerfil, onAdministrar, onAgregarAmigos, onModerar, onReintentarRanking, onVerRanking, onAceptarRanking, onInvitarRanking,
  onPedirSalir, onCancelarSalir, onConfirmarSalir,
}) {
  const [pestana, setPestana] = useState('miembros');
  const permisos = permisosEnGrupo(grupo);
  const lleno = grupoLleno(grupo);
  const botonSalirDelGrupo = (
    <BotonConfirmar
      titulo="Salir del grupo"
      tituloConfirmar="Confirmar salida"
      variant="secondary"
      confirmando={confirmandoSalida}
      onPedir={onPedirSalir}
      onConfirmar={onConfirmarSalir}
      onCancelar={onCancelarSalir}
      loading={saliendo}
      tamano="chico"
      style={styles.botonSalir}
    />
  );

  return (
    <View style={styles.columnaMiembros}>
      <Pestanas tamano="chico" opciones={PESTANAS} activa={pestana} onElegir={setPestana} />

      {pestana === 'miembros' && (
          <FlatList
            style={styles.flex}
            data={grupo.miembros || []}
            keyExtractor={(m) => String(m.id)}
            // Va dentro de la lista para no sacarle alto: en horizontal sobra poco
            ListHeaderComponent={
              <>
                <Text style={styles.miembrosTitulo}>Miembros ({grupo.totalMiembros ?? 0})</Text>
                {permisos.admin || permisos.agregar ? (
                  <Button
                    title={lleno ? `Grupo completo (${MAXIMO_INTEGRANTES_GRUPO})` : 'Agregar amigos'}
                    onPress={onAgregarAmigos}
                    disabled={lleno}
                    tamano="chico"
                    style={styles.botonAgregar}
                  />
                ) : null}
              </>
            }
            // Administrar y Salir van al final de la lista: fijos abajo dejaban ver apenas dos personas
            ListFooterComponent={
              <>
                {permisos.algo ? (
                  <Button
                    title={grupo.esAdmin ? 'Administrar grupo' : 'Editar grupo'}
                    onPress={onAdministrar}
                    tamano="chico"
                    style={styles.botonSalir}
                  />
                ) : null}
                {botonSalirDelGrupo}
              </>
            }
            renderItem={({ item }) => (
              <View style={styles.miembro}>
                <TouchableOpacity
                  style={styles.flex}
                  onPress={() => onAbrirPerfil(item.id)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver el perfil de ${item.nombre}${item.id === miId ? ' (vos)' : ''}${esAdmin(item) ? ', admin' : ''}${item.bloqueado ? ', bloqueado' : ''}`}
                >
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
      )}

      {pestana === 'ranking' && (
        <PanelRanking
          ranking={ranking}
          error={errorRanking}
          onReintentar={onReintentarRanking}
          miId={miId}
          puedeInvitar={permisos.enviar}
          accionRanking={accionRanking}
          onVerRanking={onVerRanking}
          onAceptarRanking={onAceptarRanking}
          onInvitarRanking={onInvitarRanking}
        />
      )}

      {pestana === 'ranking' && botonSalirDelGrupo}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  columnaMiembros: { width: '30%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  miembrosTitulo: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  opciones: { color: 'rgba(255,255,255,0.75)', fontSize: 18, fontWeight: 'bold', paddingHorizontal: 4 },
  miembro: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  miembroNombre: { color: '#fff', fontSize: 13, fontWeight: '600' },
  admin: { color: COLORES.amarillo, fontSize: 11, fontWeight: 'bold' },
  miembroUsuario: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  botonAgregar: { marginBottom: 4 },
  botonSalir: { marginTop: 8 },
});
