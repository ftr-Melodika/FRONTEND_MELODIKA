// Archivo: src/components/grupos/PanelGrupo.js
// Columna derecha del chat de un grupo: pestañas de miembros y ranking,
// y el botón de salir del grupo.
import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { BotonConfirmar } from '../ui/BotonConfirmar';
import { Pestanas } from '../ui/Pestanas';
import { PanelRanking } from './PanelRanking';
import { esAdmin, permisosEnGrupo } from '../../utils/social/grupos';
import { COLORES } from '../../theme/colores';

const PESTANAS = [
  { id: 'miembros', titulo: 'Miembros' },
  { id: 'ranking', titulo: 'Ranking' },
];

export function PanelGrupo({
  grupo, miId, ranking, errorRanking, accionRanking, confirmandoSalida, saliendo,
  onAbrirPerfil, onAdministrar, onReintentarRanking, onVerRanking, onAceptarRanking, onInvitarRanking,
  onPedirSalir, onCancelarSalir, onConfirmarSalir,
}) {
  const [pestana, setPestana] = useState('miembros');

  return (
    <View style={styles.columnaMiembros}>
      <Pestanas tamano="chico" opciones={PESTANAS} activa={pestana} onElegir={setPestana} />

      {pestana === 'miembros' && (
        <>
          <Text style={styles.miembrosTitulo}>Miembros ({grupo.totalMiembros ?? 0})</Text>
          <FlatList
            style={styles.flex}
            data={grupo.miembros || []}
            keyExtractor={(m) => String(m.id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.miembro}
                onPress={() => onAbrirPerfil(item.id)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Ver el perfil de ${item.nombre}${item.id === miId ? ' (vos)' : ''}${esAdmin(item) ? ', admin' : ''}`}
              >
                <Text style={styles.miembroNombre} numberOfLines={1}>
                  {item.nombre}{item.id === miId ? ' (vos)' : ''}{esAdmin(item) ? <Text style={styles.admin}>  Admin</Text> : null}
                </Text>
                <Text style={styles.miembroUsuario} numberOfLines={1}>@{item.username}</Text>
              </TouchableOpacity>
            )}
          />
          {permisosEnGrupo(grupo).algo ? (
            <Button
              title={grupo.esAdmin ? 'Administrar grupo' : 'Editar grupo'}
              onPress={onAdministrar}
              tamano="chico"
              style={styles.botonSalir}
            />
          ) : null}
        </>
      )}

      {pestana === 'ranking' && (
        <PanelRanking
          ranking={ranking}
          error={errorRanking}
          onReintentar={onReintentarRanking}
          miId={miId}
          puedeInvitar={permisosEnGrupo(grupo).enviar}
          accionRanking={accionRanking}
          onVerRanking={onVerRanking}
          onAceptarRanking={onAceptarRanking}
          onInvitarRanking={onInvitarRanking}
        />
      )}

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
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  columnaMiembros: { width: '30%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  miembrosTitulo: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  miembro: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  miembroNombre: { color: '#fff', fontSize: 13, fontWeight: '600' },
  admin: { color: COLORES.amarillo, fontSize: 11, fontWeight: 'bold' },
  miembroUsuario: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  botonSalir: { marginTop: 8 },
});
