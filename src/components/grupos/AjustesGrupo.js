// Permisos del grupo. Solo para admins. Cada interruptor se guarda al tocarlo.
import { ScrollView, View, Text, Switch, StyleSheet } from 'react-native';

const AJUSTES = [
  { clave: 'soloAdminsEnvian', titulo: 'Solo los admins envían mensajes' },
  { clave: 'todosEditan', titulo: 'Todos pueden editar nombre, descripción y foto' },
  { clave: 'todosAgregan', titulo: 'Todos pueden agregar amigos' },
];

export function AjustesGrupo({ grupo, ocupado, onCambiar }) {
  return (
    <ScrollView style={styles.lista}>
      {AJUSTES.map(({ clave, titulo }) => (
        <View key={clave} style={styles.fila}>
          <Text style={styles.titulo}>{titulo}</Text>
          <Switch
            value={!!grupo.permisos?.[clave]}
            onValueChange={(activado) => onCambiar({ [clave]: activado })}
            disabled={ocupado}
            trackColor={{ false: 'rgba(255,255,255,0.3)', true: '#b28cff' }}
            thumbColor="#fff"
            accessibilityLabel={titulo}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: { flex: 1 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  titulo: { flex: 1, color: '#fff', fontSize: 14 },
});
