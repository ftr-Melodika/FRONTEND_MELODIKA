// Los miembros del grupo para quien lo administra: nombrar o quitar admins y sacar gente.
// Sacar pide un segundo toque para confirmar.
import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { esAdmin, sePuedeGestionar } from '../../../utils/social/grupos';

export function MiembrosAdmin({ miembros, miId, enCurso, onNombrar, onQuitar, onSacar, onAgregar }) {
  const [porSacar, setPorSacar] = useState(null);
  const ocupado = enCurso !== null;

  return (
    <View style={styles.columna}>
      <ScrollView style={styles.columna}>
        {miembros.map((m) => {
          const admin = esAdmin(m);
          const confirmando = porSacar === m.id;
          return (
            <View key={m.id} style={styles.fila}>
              <Text style={styles.usuario} numberOfLines={1}>
                @{m.username}{m.id === miId ? ' (vos)' : ''}{admin ? <Text style={styles.admin}>  Admin</Text> : null}
              </Text>
              {sePuedeGestionar(m, miId) ? (
                <>
                  <Button
                    title={admin ? 'Quitar admin' : 'Hacer admin'}
                    variant="secondary"
                    onPress={() => { setPorSacar(null); (admin ? onQuitar : onNombrar)(m.id); }}
                    loading={enCurso === `admin-${m.id}`}
                    disabled={ocupado}
                    style={styles.boton}
                  />
                  <Button
                    title={confirmando ? 'Confirmar' : 'Sacar'}
                    variant="danger"
                    onPress={() => {
                      if (!confirmando) return setPorSacar(m.id);
                      setPorSacar(null);
                      return onSacar(m.id);
                    }}
                    loading={enCurso === `sacar-${m.id}`}
                    disabled={ocupado}
                    style={styles.boton}
                  />
                </>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      <Button title="Agregar amigos" onPress={onAgregar} disabled={ocupado} style={styles.agregar} />
    </View>
  );
}

const styles = StyleSheet.create({
  columna: { flex: 1 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  usuario: { flex: 1, color: '#fff', fontSize: 13 },
  admin: { color: '#ffd35c', fontSize: 11, fontWeight: 'bold' },
  boton: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 10, marginVertical: 0 },
  agregar: { minHeight: 40, paddingVertical: 6, marginVertical: 0, marginTop: 8 },
});
