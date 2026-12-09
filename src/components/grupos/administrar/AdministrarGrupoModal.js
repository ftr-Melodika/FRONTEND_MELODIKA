// La ventana para administrar un grupo, en pestañas: datos (foto, nombre y descripción), miembros
// (admins, sacar y agregar) y ajustes. Quien no es admin ve solo lo que los
// permisos del grupo le dejan hacer.
// Se monta solo mientras está abierta, así el formulario arranca con los datos actuales.
import { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { BarraTeclado } from '../../form/BarraTeclado';
import { DatosGrupo } from './DatosGrupo';
import { MiembrosAdmin } from './MiembrosAdmin';
import { AgregarMiembros } from './AgregarMiembros';
import { AjustesGrupo } from './AjustesGrupo';
import { permisosEnGrupo } from '../../../utils/social/grupos';
import { PROPS_CORTINA, colorCortina } from '../../../theme/cortina';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { useServicioGrupos } from '../../../hooks/useServicios';

// `onCambio` recibe el detalle del grupo que devuelve el backend después de cada cambio.
// Con `abrirAgregando` arranca directo en el selector de amigos.
export function AdministrarGrupoModal({ grupo, grupoId, miId, abrirAgregando = false, onCambio, onCerrar }) {
  const gruposService = useServicioGrupos();
  const permisos = permisosEnGrupo(grupo);
  const pestanas = [
    permisos.editar && { id: 'datos', titulo: 'Datos' },
    (permisos.admin || permisos.agregar) && { id: 'miembros', titulo: 'Miembros' },
    permisos.admin && { id: 'ajustes', titulo: 'Ajustes' },
  ].filter(Boolean);

  const [elegida, setElegida] = useState(abrirAgregando ? 'miembros' : null);
  // Si cambian los permisos mientras está abierta, puede que la pestaña elegida ya no exista
  const pestana = pestanas.find((p) => p.id === elegida)?.id ?? pestanas[0]?.id;
  const [agregando, setAgregando] = useState(abrirAgregando);
  // Qué pedido está en curso (para mostrar el indicador en ese botón y frenar los demás)
  const [enCurso, setEnCurso] = useState(null);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const ocupado = enCurso !== null;

  const limpiar = () => {
    setError(null);
    setAviso(null);
  };

  const ejecutar = async (clave, accion) => {
    setEnCurso(clave);
    limpiar();
    try {
      onCambio(await accion());
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setEnCurso(null);
    }
  };

  // Los avisos de éxito van adentro de la ventana (en verde): un cartelito de la pantalla de atrás
  // quedaría tapado por el Modal en iPhone y Android
  const ejecutarYAvisar = async (clave, accion, textoExito) => {
    if (await ejecutar(clave, accion)) setAviso(textoExito);
  };

  const guardar = (cambios) => ejecutarYAvisar('guardar', () => gruposService.editar(miId, grupoId, cambios), 'Cambios guardados.');

  const arrobaDe = (id) => {
    const miembro = grupo.miembros?.find((m) => m.id === id);
    return miembro ? `@${miembro.username}` : 'Esa persona';
  };

  const agregar = async (ids) => {
    if (!(await ejecutar('agregar', () => gruposService.agregarMiembros(miId, grupoId, ids)))) return;
    setAgregando(false);
    setAviso('Integrantes agregados.');
    setTanda((n) => n + 1);
  };

  // Al agregar, quien no es admin se queda en el selector: se arma de nuevo, sin nada marcado
  const [tanda, setTanda] = useState(0);

  const miembros = () => {
    // Quien no es admin solo puede agregar: va directo al selector
    if (agregando || !permisos.admin) {
      return (
        <AgregarMiembros
          key={tanda}
          miId={miId}
          miembros={grupo.miembros}
          agregando={enCurso === 'agregar'}
          onAgregar={agregar}
          onVolver={permisos.admin ? () => setAgregando(false) : undefined}
        />
      );
    }
    return (
      <MiembrosAdmin
        miembros={grupo.miembros || []}
        miId={miId}
        enCurso={enCurso}
        onNombrar={(id) => ejecutarYAvisar(`admin-${id}`, () => gruposService.nombrarAdmin(miId, grupoId, id), `${arrobaDe(id)} ahora es admin.`)}
        onQuitar={(id) => ejecutarYAvisar(`admin-${id}`, () => gruposService.quitarAdmin(miId, grupoId, id), `${arrobaDe(id)} ya no es admin.`)}
        onSacar={(id) => ejecutarYAvisar(`sacar-${id}`, () => gruposService.sacarMiembro(miId, grupoId, id), `Sacaste a ${arrobaDe(id)} del grupo.`)}
        onAgregar={() => { limpiar(); setAgregando(true); }}
      />
    );
  };

  return (
    <Modal visible {...PROPS_CORTINA} animationType="fade" supportedOrientations={['landscape']} onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <View style={styles.encabezado}>
            <Text style={styles.titulo}>{permisos.admin ? 'Administrar grupo' : 'Editar grupo'}</Text>
            <Button title="Cerrar" variant="secondary" onPress={onCerrar} disabled={ocupado} style={styles.cerrar} />
          </View>

          <View style={styles.pestanas}>
            {pestanas.map(({ id, titulo }) => (
              <TouchableOpacity
                key={id}
                style={[styles.pestana, pestana === id && styles.pestanaActiva]}
                onPress={() => { limpiar(); setElegida(id); }}
                disabled={ocupado}
                accessibilityRole="tab"
                accessibilityState={{ selected: pestana === id }}
                activeOpacity={0.8}
              >
                <Text style={styles.pestanaTexto}>{titulo}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

          {pestana === 'datos' && <DatosGrupo grupo={grupo} guardando={enCurso === 'guardar'} ocupado={ocupado} onGuardar={guardar} />}
          {pestana === 'miembros' && miembros()}
          {pestana === 'ajustes' && (
            <AjustesGrupo
              grupo={grupo}
              ocupado={ocupado}
              onCambiar={(ajustes) => ejecutarYAvisar('ajustes', () => gruposService.cambiarAjustes(miId, grupoId, ajustes), 'Ajuste guardado.')}
            />
          )}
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
  cerrar: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
  pestanas: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  pestana: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  pestanaActiva: { backgroundColor: 'rgba(178,140,255,0.3)', borderColor: '#b28cff' },
  pestanaTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: '#a3fba3', fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
