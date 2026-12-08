// La ventana para administrar un grupo, en pestañas: datos (foto, nombre y descripción), miembros
// (admins, sacar y agregar) y ajustes. Quien no es admin ve solo lo que los
// permisos del grupo le dejan hacer.
// Se monta solo mientras está abierta, así el formulario arranca con los datos actuales.
import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { ModalPanel } from '../../ui/ModalTarjeta';
import { Pestanas } from '../../ui/Pestanas';
import { DatosGrupo } from './DatosGrupo';
import { MiembrosAdmin } from './MiembrosAdmin';
import { AgregarMiembros } from './AgregarMiembros';
import { AjustesGrupo } from './AjustesGrupo';
import { permisosEnGrupo } from '../../../utils/social/grupos';
import { useServicioGrupos } from '../../../hooks/useServicios';
import { useAccion } from '../../../hooks/ui/useAccion';
import { COLORES } from '../../../theme/colores';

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
  // Solo los campos que se tocaron en "Datos": viven acá para no perderse al cambiar de pestaña
  const [borrador, setBorrador] = useState({});
  // Qué pedido está en curso (para mostrar el indicador en ese botón y frenar los demás)
  const { ocupado, enCurso, error, setError, ejecutar: ejecutarAccion } = useAccion();
  const [aviso, setAviso] = useState(null);

  const limpiar = () => {
    setError(null);
    setAviso(null);
  };

  const ejecutar = (clave, accion) => {
    setAviso(null);
    return ejecutarAccion(async () => onCambio(await accion()), { clave });
  };

  const guardar = async (cambios) => {
    const guardado = borrador;
    if (!(await ejecutar('guardar', () => gruposService.editar(miId, grupoId, cambios)))) return;
    // Si mientras se guardaba se siguió escribiendo, eso queda
    setBorrador((actual) => (actual === guardado ? {} : actual));
    setAviso('Cambios guardados.');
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
        onNombrar={(id) => ejecutar(`admin-${id}`, () => gruposService.nombrarAdmin(miId, grupoId, id))}
        onQuitar={(id) => ejecutar(`admin-${id}`, () => gruposService.quitarAdmin(miId, grupoId, id))}
        onSacar={(id) => ejecutar(`sacar-${id}`, () => gruposService.sacarMiembro(miId, grupoId, id))}
        onAgregar={() => { limpiar(); setAgregando(true); }}
      />
    );
  };

  return (
    <ModalPanel titulo={permisos.admin ? 'Administrar grupo' : 'Editar grupo'} onCerrar={onCerrar} ocupado={ocupado}>
      <Pestanas
        tamano="medio"
        opciones={pestanas}
        activa={pestana}
        onElegir={(id) => { limpiar(); setElegida(id); }}
        disabled={ocupado}
      />

      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

      {pestana === 'datos' && (
        <DatosGrupo
          grupo={grupo}
          borrador={borrador}
          onBorrador={setBorrador}
          guardando={enCurso === 'guardar'}
          ocupado={ocupado}
          onGuardar={guardar}
        />
      )}
      {pestana === 'miembros' && miembros()}
      {pestana === 'ajustes' && (
        <AjustesGrupo
          grupo={grupo}
          ocupado={ocupado}
          onCambiar={(ajustes) => ejecutar('ajustes', () => gruposService.cambiarAjustes(miId, grupoId, ajustes))}
        />
      )}
    </ModalPanel>
  );
}

const styles = StyleSheet.create({
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginBottom: 6 },
  aviso: { color: COLORES.verde, fontSize: 14, textAlign: 'center', marginBottom: 6 },
});
