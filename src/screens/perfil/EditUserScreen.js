import { useState, useContext, useEffect, useRef } from 'react';
import { Text, StyleSheet, Alert } from 'react-native';
import { Button } from '../../components/ui/Button';
import { PantallaTarjeta } from '../../components/ui/PantallaTarjeta';
import { EncabezadoPerfil } from '../../components/perfil/EncabezadoPerfil';
import { FormularioPerfil } from '../../components/perfil/FormularioPerfil';
import { FilaInterruptor } from '../../components/form/campos/FilaInterruptor';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AuthContext } from '../../context/AuthContext';
import { useFormularioPerfil } from '../../hooks/useFormularioPerfil';
import { cambiosDePerfil, valoresInicialesPerfil, cumpleEdadMinima, MENSAJE_MENOR_DE_EDAD } from '../../utils/formularioPerfil';
import { useServicioPerfiles } from '../../hooks/useServicios';
import { COLORES } from '../../theme/colores';


export function EditUserScreen({ route, navigation }) {
  const perfilesService = useServicioPerfiles();
  // Recibimos el perfil desde la navegación
  const { perfilAEditar } = route.params;
  const { perfil: perfilActivo, actualizarPerfil, quitarPerfil } = useContext(AuthContext);
  const esPerfilActivo = perfilActivo?.id === perfilAEditar?.id;
  // Si venimos desde el menú (Configuración) volvemos al Home; si no, a la selección de perfiles
  const vieneDeSelectUser = navigation.getState()?.routes?.some((r) => r.name === 'SelectUser');

  const { valores, cambiar } = useFormularioPerfil(perfilAEditar);
  // Con qué arrancó el formulario: al guardar se compara para mandar solo lo que la persona cambió
  const [iniciales] = useState(() => valoresInicialesPerfil(perfilAEditar));
  const [esPublico, setEsPublico] = useState(perfilAEditar?.esPublico ?? true);

  const [loading, setLoading] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  // perfilAEditar puede ser una copia vieja guardada en la sesión, así que pedimos el valor real.
  // Si el usuario ya tocó el interruptor, su elección manda sobre lo que llegue.
  const privacidadTocadaRef = useRef(false);
  const privacidadConfirmadaRef = useRef(false);
  const zurdoTocadoRef = useRef(false);
  const perfilId = perfilAEditar?.id;

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const perfilReal = await perfilesService.obtenerPerfil(perfilId);
        if (!cancelado && perfilReal && !zurdoTocadoRef.current) cambiar('esZurdo', perfilReal.esZurdo === true);
        if (cancelado || typeof perfilReal?.esPublico !== 'boolean') return;
        privacidadConfirmadaRef.current = true;
        if (!privacidadTocadaRef.current) setEsPublico(perfilReal.esPublico);
      } catch (error) {
        console.log('Error leyendo la privacidad del perfil:', error.message);
      }
    })();
    return () => { cancelado = true; };
  }, [perfilId]);

  const handleCambioPrivacidad = (valor) => {
    privacidadTocadaRef.current = true;
    setErrorGuardado(null);
    setEsPublico(valor);
  };

  const cambiarCampo = (campo, valor) => {
    if (campo === 'esZurdo') zurdoTocadoRef.current = true;
    cambiar(campo, valor);
  };

  const handleUpdate = async () => {
    if (!valores.nombre || !valores.fechaNacimiento) return Alert.alert('Error', 'El nombre y la fecha de nacimiento son obligatorios.');
    // Solo si la cambió: un perfil que ya existía puede seguir guardando otros datos
    if (valores.fechaNacimiento !== iniciales.fechaNacimiento && !cumpleEdadMinima(valores.fechaNacimiento)) {
      setErrorGuardado(MENSAJE_MENOR_DE_EDAD);
      return Alert.alert('Error', MENSAJE_MENOR_DE_EDAD);
    }
    
    setLoading(true);
    setErrorGuardado(null);
    try {
      const datosActualizados = cambiosDePerfil(valores, iniciales);
      // No mandamos un valor que no sabemos si es real: podría pisar la privacidad con una copia vieja
      const enviaPrivacidad = privacidadTocadaRef.current || privacidadConfirmadaRef.current;
      if (enviaPrivacidad) datosActualizados.esPublico = esPublico;

      const perfilActualizado = await perfilesService.editarPerfil(perfilAEditar.id, datosActualizados);

      // Nunca mostramos éxito si la privacidad guardada no es la que eligió el usuario
      if (enviaPrivacidad && perfilActualizado?.esPublico !== esPublico) {
        throw new Error('No pudimos guardar la privacidad de tu perfil. Probá de nuevo.');
      }

      Alert.alert('¡Excelente!', 'Perfil actualizado correctamente.');

      // Si es el perfil que está en uso, actualizamos también la sesión
      if (esPerfilActivo && perfilActualizado) await actualizarPerfil(perfilActualizado);

      if (!vieneDeSelectUser) {
        // Por las dudas: si no quedó ninguna pantalla debajo, se va a Inicio
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.popTo('Home');
        return;
      }

      // Volvemos a SelectUserScreen pasándole el perfil actualizado para optimizar el estado local
      navigation.popTo('SelectUser', { perfilActualizado: perfilActualizado }, { merge: true });
    } catch (error) {
      // También queda escrito en la pantalla: el Alert no se ve en todas las plataformas
      setErrorGuardado(error.message);
      Alert.alert('Error al actualizar', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Evita abrir dos avisos de "Eliminar" (o borrar dos veces) si se toca el botón rápido
  const eliminandoRef = useRef(false);

  const handleDelete = () => {
    if (eliminandoRef.current) return;
    eliminandoRef.current = true;
    Alert.alert(
      'Eliminar Perfil',
      `¿Estás seguro de que querés eliminar a ${valores.nombre}? Se borran su progreso, amistades, favoritas y mensajes. En los grupos queda «Mensaje eliminado» en su lugar. Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => { eliminandoRef.current = false; } },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await perfilesService.eliminarPerfil(perfilAEditar.id);
              Alert.alert('Perfil eliminado', 'El perfil se eliminó correctamente.');

              // Si borramos el perfil en uso, lo sacamos de la sesión y volvemos a elegir perfil
              if (esPerfilActivo) await quitarPerfil();
              if (!vieneDeSelectUser) {
                navigation.reset({ index: 0, routes: [{ name: 'SelectUser' }] });
                return;
              }

              // Volvemos pasándole el ID eliminado para quitarlo del estado local
              navigation.popTo('SelectUser', { perfilEliminadoId: perfilAEditar.id }, { merge: true });
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              eliminandoRef.current = false;
              setLoading(false);
            }
          }
        }
      ],
      { cancelable: true, onDismiss: () => { eliminandoRef.current = false; } }
    );
  };

  return (
    <PantallaTarjeta>
      {vieneDeSelectUser ? (
        <EncabezadoPerfil titulo="Editar perfil" onVolver={() => navigation.goBack()} />
      ) : (
        // Desde el menú (Configuración) el volver es el propio menú
        <ScreenHeader title="Configuración del perfil" />
      )}
      <FormularioPerfil valores={valores} onCambiar={cambiarCampo} editando />

      <FilaInterruptor
        titulo={esPublico ? 'Perfil público' : 'Perfil privado'}
        icono={esPublico ? 'globo' : 'candado'}
        detalle={esPublico
          ? 'Cualquier usuario puede ver tus estadísticas.'
          : 'Solo tus amigos pueden ver tus estadísticas.'}
        etiqueta="Perfil público"
        value={esPublico}
        onValueChange={handleCambioPrivacidad}
      />

      {!!errorGuardado && <Text style={styles.errorGuardado}>{errorGuardado}</Text>}

      <Button title="Guardar Cambios" onPress={handleUpdate} loading={loading} />

      {/* Botón rojo secundario para eliminar */}
      <Button
        title="Eliminar perfil"
        variant="danger"
        onPress={handleDelete}
        style={styles.deleteButton}
      />
    </PantallaTarjeta>
  );
}

const styles = StyleSheet.create({
  deleteButton: { marginTop: 12 },
  errorGuardado: { color: COLORES.rosa, fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
});
