// Permisos del grupo. Solo para admins. Cada interruptor se guarda al tocarlo.
import { ScrollView, StyleSheet } from 'react-native';
import { FilaInterruptor } from '../../form/campos/FilaInterruptor';

const AJUSTES = [
  { clave: 'soloAdminsEnvian', titulo: 'Solo los admins envían mensajes' },
  { clave: 'todosEditan', titulo: 'Todos pueden editar nombre, descripción y foto' },
  { clave: 'todosAgregan', titulo: 'Todos pueden agregar amigos' },
];

export function AjustesGrupo({ grupo, ocupado, onCambiar }) {
  return (
    <ScrollView style={styles.lista}>
      {AJUSTES.map(({ clave, titulo }) => (
        <FilaInterruptor
          key={clave}
          enLista
          titulo={titulo}
          value={!!grupo.permisos?.[clave]}
          onValueChange={(activado) => onCambiar({ [clave]: activado })}
          disabled={ocupado}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: { flex: 1 },
});
