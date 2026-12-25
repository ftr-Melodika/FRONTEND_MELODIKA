// Archivo: src/components/ranking/PodioRanking.js
// El podio de un ranking: 2°, 1° y 3°, con foto, nombre y XP. Un lugar sin nadie se ve apagado.
import { View, StyleSheet } from 'react-native';
import { AvatarUsuario } from '../ui/AvatarUsuario';
import { COLORES_ICONO } from '../icono/Icono';
import { armarPodio, nombreDeParticipante } from '../../utils/social/ranking';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../ui/Texto';

const ESCALONES = {
  1: { alto: 84, color: COLORES_ICONO.oro },
  2: { alto: 62, color: COLORES_ICONO.plata },
  3: { alto: 44, color: COLORES_ICONO.bronce },
};

export function PodioRanking({ participantes, miId }) {
  return (
    <View style={styles.podio}>
      {armarPodio(participantes).map(({ lugar, participante }) => {
        const { alto, color } = ESCALONES[lugar];
        const nombre = participante ? nombreDeParticipante(participante) : null;
        const esYo = !!participante?.id && participante.id === miId;
        return (
          <View
            key={lugar}
            style={[styles.puesto, !participante && styles.vacio]}
            accessible
            accessibilityLabel={participante ? `Puesto ${lugar}: ${esYo ? 'vos' : nombre}, ${participante.xp ?? 0} XP` : `Puesto ${lugar}: libre`}
          >
            {!!participante && (
              <>
                <AvatarUsuario nombre={nombre} foto={participante.avatar_url} tamano={44} style={{ borderWidth: 3, borderColor: color }} />
                <Text style={styles.nombre} numberOfLines={1}>{esYo ? 'Vos' : `@${nombre}`}</Text>
                <Text style={styles.xp}>{participante.xp ?? 0} XP</Text>
              </>
            )}
            <View style={[styles.escalon, { height: alto, backgroundColor: color }]}>
              <Text style={styles.lugar}>{lugar}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  podio: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 },
  puesto: { flex: 1, maxWidth: 128, alignItems: 'center' },
  vacio: { opacity: 0.3 },
  nombre: { color: '#fff', fontSize: 13, fontWeight: 'bold', marginTop: 4 },
  xp: { color: COLORES.verde, fontSize: 12, marginBottom: 5 },
  escalon: { width: '100%', borderTopLeftRadius: 10, borderTopRightRadius: 10, alignItems: 'center', justifyContent: 'center' },
  lugar: { color: COLORES.tarjeta, fontSize: 24, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});
