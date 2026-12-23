// Archivo: src/screens/perfil/EditUserScreen.js
import { useState, useContext, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { Button } from '../../components/ui/Button';
import { PantallaTarjeta } from '../../components/ui/tarjetas/PantallaTarjeta';
import { EncabezadoPerfil } from '../../components/perfil/EncabezadoPerfil';
import { FormularioPerfil } from '../../components/perfil/FormularioPerfil';
import { FilaInterruptor } from '../../components/form/campos/FilaInterruptor';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AuthContext } from '../../context/AuthContext';
import { useFormularioPerfil } from '../../hooks/cuenta/useFormularioPerfil';
import { cambiosDePerfil, valoresInicialesPerfil, cumpleEdadMinima, MENSAJE_MENOR_DE_EDAD } from '../../utils/formularioPerfil';
import { useServicioPerfiles } from '../../hooks/useServicios';
import { usePerfil, mensajeError } from '../../hooks/useConsultas';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { useAvisos } from '../../hooks/useAvisos';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';


export function EditUserScreen({ route, navigation }) {
  const perfilesService = useServicioPerfiles();
  const { mostrarAlerta, mostrarToast } = useAvisos();
  // Recibimos el perfil desde la navegación
  const { perfilAEditar } = route.params;
  const { perfil: perfilActivo, actualizarPerfil, quitarPerfil } = useContext(AuthContext);
  const esPerfilActivo = perfilActivo?.id === perfilAEditar?.id;
  // Si venimos desde Mi perfil volvemos ahí; si no, a la selección de perfiles
  const vieneDeSelectUser = navigation.getState()?.routes?.some((r) => r.name === 'SelectUser');

  const { valores, cambiar } = useFormularioPerfil(perfilAEditar);
  // Lo guardado: al guardar se compara para mandar solo lo que la persona cambió (zurdo y privacidad se
  // corrigen abajo con el valor real)
  const [iniciales, setIniciales] = useState(() => valoresInicialesPerfil(perfilAEditar));
  const [esPublico, setEsPublico] = useState(perfilAEditar?.esPublico ?? true);

  const [privacidadReal, setPrivacidadReal] = useState(undefined);

  const [loading, setLoading] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  // perfilAEditar puede ser una copia vieja guardada en la sesión, así que pedimos el valor real.
  // Si el usuario ya tocó el interruptor, su elección manda sobre lo que llegue.
  const privacidadTocadaRef = useRef(false);
  const zurdoTocadoRef = useRef(false);
  const perfilId = perfilAEditar?.id;

  const consultaPerfil = usePerfil(perfilId);
  const perfilReal = consultaPerfil.data;
  // Si no se pudo leer, se avisa con "Reintentar"; el formulario se puede usar igual con la copia de la sesión
  const errorCarga = mensajeError(consultaPerfil);

  useEffect(() => {
    if (!perfilReal) return;
    const zurdoReal = perfilReal.esZurdo === true;
    setIniciales((anteriores) => ({ ...anteriores, esZurdo: zurdoReal }));
    if (!zurdoTocadoRef.current) cambiar('esZurdo', zurdoReal);
    if (typeof perfilReal.esPublico !== 'boolean') return;
    setPrivacidadReal(perfilReal.esPublico);
    if (!privacidadTocadaRef.current) setEsPublico(perfilReal.esPublico);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perfilReal]);

  const handleCambioPrivacidad = (valor) => {
    privacidadTocadaRef.current = true;
    setErrorGuardado(null);
    setEsPublico(valor);
  };

  const cambiarCampo = (campo, valor) => {
    if (campo === 'esZurdo') zurdoTocadoRef.current = true;
    cambiar(campo, valor);
  };

  const cambios = cambiosDePerfil(valores, iniciales);
  // La privacidad va si la tocaste y es distinta de la real (o si todavía no sabemos cuál es la real)
  const enviaPrivacidad = privacidadTocadaRef.current && esPublico !== privacidadReal;
  const hayCambios = Object.keys(cambios).length > 0 || enviaPrivacidad;

  const handleUpdate = async () => {
    if (!valores.nombre || !valores.fechaNacimiento) return mostrarAlerta('Faltan datos', 'El nombre y la fecha de nacimiento son obligatorios.');
    if (!hayCambios) return undefined;
    // Solo si la cambió: un perfil que ya existía puede seguir guardando otros datos
    if (valores.fechaNacimiento !== iniciales.fechaNacimiento && !cumpleEdadMinima(valores.fechaNacimiento)) {
      setErrorGuardado(MENSAJE_MENOR_DE_EDAD);
      return mostrarAlerta('Revisá los datos', MENSAJE_MENOR_DE_EDAD);
    }
    
    setLoading(true);
    setErrorGuardado(null);
    try {
      const datosActualizados = { ...cambios };
      if (enviaPrivacidad) datosActualizados.esPublico = esPublico;

      const perfilActualizado = await perfilesService.editarPerfil(perfilAEditar.id, datosActualizados);

      // Nunca mostramos éxito si la privacidad guardada no es la que eligió el usuario
      if (enviaPrivacidad && perfilActualizado?.esPublico !== esPublico) {
        throw new Error('No pudimos guardar la privacidad de tu perfil. Probá de nuevo.');
      }

      mostrarToast('Guardamos los cambios del perfil.', 'exito');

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
      // También queda escrito en la pantalla, al lado del botón, para tenerlo a la vista mientras se corrige
      setErrorGuardado(error.message);
      mostrarAlerta('No pudimos guardar el perfil', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Evita abrir dos avisos de "Eliminar" (o borrar dos veces) si se toca el botón rápido
  const eliminandoRef = useRef(false);

  const handleDelete = () => {
    if (eliminandoRef.current) return;
    eliminandoRef.current = true;
    // Al cerrar la ventana sin elegir (atrás en Android) cuenta como "Cancelar"
    mostrarAlerta(
      'Eliminar perfil',
      `¿Seguro que querés eliminar a ${valores.nombre}? Se borran su progreso, amistades, favoritas y mensajes. En los grupos queda «Mensaje eliminado» en su lugar. Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => { eliminandoRef.current = false; } },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await perfilesService.eliminarPerfil(perfilAEditar.id);
              mostrarToast('Eliminamos el perfil.', 'exito');

              // Si borramos el perfil en uso, lo sacamos de la sesión y volvemos a elegir perfil
              if (esPerfilActivo) await quitarPerfil();
              if (!vieneDeSelectUser) {
                navigation.reset({ index: 0, routes: [{ name: 'SelectUser' }] });
                return;
              }

              // Volvemos pasándole el ID eliminado para quitarlo del estado local
              navigation.popTo('SelectUser', { perfilEliminadoId: perfilAEditar.id }, { merge: true });
            } catch (error) {
              mostrarAlerta('No pudimos eliminar el perfil', error.message);
            } finally {
              eliminandoRef.current = false;
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <PantallaTarjeta>
      {vieneDeSelectUser ? (
        <EncabezadoPerfil titulo="Editar perfil" onVolver={() => navigation.goBack()} />
      ) : (
        // Desde Mi perfil el volver es el propio menú
        <ScreenHeader title="Editar perfil" />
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

      {!!errorCarga && (
        <EstadoError mensaje={errorCarga} onReintentar={() => consultaPerfil.refetch()} reintentando={consultaPerfil.isFetching} />
      )}

      {!!errorGuardado && <Text style={styles.errorGuardado}>{errorGuardado}</Text>}

      <Button title="Guardar Cambios" onPress={handleUpdate} loading={loading} disabled={!hayCambios} />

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
