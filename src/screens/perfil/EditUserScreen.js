import { TextoConIcono } from '../../components/icono/Icono';
import { useState, useContext, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Switch } from 'react-native';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { DatePickerField } from '../../components/form/campos/DatePickerField';
import { DropdownField } from '../../components/form/campos/DropdownField';
import { PaisField } from '../../components/form/campos/PaisField';
import { ModoZurdoField } from '../../components/form/campos/ModoZurdoField';
import { OPCIONES_GENERO } from '../../data/generos';
import { FormScroll } from '../../components/form/FormScroll';
import { AvatarPicker } from '../../components/form/campos/AvatarPicker';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AuthContext } from '../../context/AuthContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioPerfiles } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { cambiosDelPerfil } from '../../utils/cuenta/perfil';


export function EditUserScreen({ route, navigation }) {
  const perfilesService = useServicioPerfiles();
  const { mostrarAlerta, mostrarToast } = useAvisos();
  // Recibimos el perfil desde la navegación
  const { perfilAEditar } = route.params;
  const { perfil: perfilActivo, actualizarPerfil, quitarPerfil } = useContext(AuthContext);
  const esPerfilActivo = perfilActivo?.id === perfilAEditar?.id;
  // Si venimos desde el menú (Configuración) volvemos al Home; si no, a la selección de perfiles
  const vieneDeSelectUser = navigation.getState()?.routes?.some((r) => r.name === 'SelectUser');

  // Lo guardado, para mandar solo lo que cambió. Zurdo y privacidad se corrigen con el valor real (abajo)
  const [guardado, setGuardado] = useState(perfilAEditar || {});
  const [nombre, setNombre] = useState(perfilAEditar?.nombre || '');
  const [username] = useState(perfilAEditar?.username || ''); // Readonly
  const [pais, setPais] = useState(perfilAEditar?.pais || '');
  const [fotoUrl, setFotoUrl] = useState(perfilAEditar?.avatarUrl || '');
  const [gender, setGender] = useState(perfilAEditar?.genero || '');
  const [esPublico, setEsPublico] = useState(perfilAEditar?.esPublico ?? true);
  const [esZurdo, setEsZurdo] = useState(perfilAEditar?.esZurdo === true);
  
  // Guardamos la fecha original si existe
  const [birthdayISO, setBirthdayISO] = useState(perfilAEditar?.fechaNacimiento || '');
  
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
        if (cancelado || !perfilReal) return;
        const zurdoReal = perfilReal.esZurdo === true;
        const privacidadReal = typeof perfilReal.esPublico === 'boolean' ? perfilReal.esPublico : undefined;
        if (privacidadReal !== undefined) privacidadConfirmadaRef.current = true;
        setGuardado((anterior) => ({ ...anterior, esZurdo: zurdoReal, ...(privacidadReal !== undefined && { esPublico: privacidadReal }) }));
        if (!zurdoTocadoRef.current) setEsZurdo(zurdoReal);
        if (privacidadReal !== undefined && !privacidadTocadaRef.current) setEsPublico(privacidadReal);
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

  const SCREEN_WIDTH = Dimensions.get('window').width;
  const cardWidth = Math.round(SCREEN_WIDTH * 0.94);

  // Solo lo que cambió: un dato viejo que no tocaste (por ejemplo, el nombre) no se vuelve a validar
  const cambios = cambiosDelPerfil(guardado, {
    nombre, fechaNacimiento: birthdayISO, pais, avatarUrl: fotoUrl, genero: gender, esZurdo,
  });
  // La privacidad va si la tocaste y es distinta de la real (o si todavía no sabemos cuál es la real)
  const enviaPrivacidad = privacidadTocadaRef.current
    && (!privacidadConfirmadaRef.current || esPublico !== guardado.esPublico);
  const hayCambios = !!cambios || enviaPrivacidad;

  const handleUpdate = async () => {
    if (!nombre || !birthdayISO) return mostrarAlerta('Faltan datos', 'El nombre y la fecha de nacimiento son obligatorios.');
    if (!hayCambios) return;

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
        // El menú reemplaza la pantalla anterior (popTo): puede no haber a dónde volver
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
      `¿Seguro que querés eliminar a ${nombre}? Se borran su progreso, amistades, favoritas y mensajes. En los grupos queda «Mensaje eliminado» en su lugar. Esta acción no se puede deshacer.`,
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
    <Background>
      <FormScroll
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.glassCard, { width: cardWidth }]}>
          {vieneDeSelectUser ? (
            <>
              <Button
                title="Volver" icono="volver"
                variant="back"
                onPress={() => navigation.goBack()}
                style={styles.backButtonInside}
                textStyle={styles.backButtonText}
              />
              <Text style={styles.title}>Editar perfil</Text>
            </>
          ) : (
            // Desde el menú (Configuración) el volver es el propio menú
            <ScreenHeader title="Configuración del perfil" />
          )}
          {/* "Quitar" deja la foto vacía y al guardar se manda en `quitar` (ver cambiosDelPerfil) */}
          <AvatarPicker value={fotoUrl} onChange={setFotoUrl} nombre={nombre} />
          
          <InputField placeholder="Nombre completo" value={nombre} onChangeText={setNombre} />
          <InputField 
            placeholder="Nombre de usuario" 
            value={username} 
            editable={false} 
            style={[styles.input, { opacity: 0.6 }]} 
          />
          <DatePickerField onDateChange={setBirthdayISO} initialValue={perfilAEditar?.fechaNacimiento} />
          <PaisField value={pais} onSelect={setPais} />
          <DropdownField label="Género" options={OPCIONES_GENERO} value={gender} onSelect={setGender} />
          <ModoZurdoField value={esZurdo} onChange={(valor) => { zurdoTocadoRef.current = true; setEsZurdo(valor); }} />

          <View style={styles.privacidad}>
            <View style={styles.privacidadTextos}>
              <TextoConIcono nombre={esPublico ? 'globo' : 'candado'} tamano={18} style={styles.privacidadTitulo}>{esPublico ? 'Perfil público' : 'Perfil privado'}</TextoConIcono>
              <Text style={styles.privacidadDetalle}>
                {esPublico
                  ? 'Cualquier usuario puede ver tus estadísticas.'
                  : 'Solo tus amigos pueden ver tus estadísticas.'}
              </Text>
            </View>
            <Switch
              value={esPublico}
              onValueChange={handleCambioPrivacidad}
              trackColor={{ false: 'rgba(255,255,255,0.3)', true: '#b28cff' }}
              thumbColor="#fff"
              accessibilityLabel="Perfil público"
            />
          </View>

          {!!errorGuardado && <Text style={styles.errorGuardado}>{errorGuardado}</Text>}

          <Button title="Guardar Cambios" onPress={handleUpdate} loading={loading} disabled={!hayCambios} />
          
          {/* Botón rojo secundario para eliminar */}
          <Button 
            title="Eliminar perfil" 
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
        </View>
      </FormScroll>
    </Background>
  );
}

const styles = StyleSheet.create({
  backButtonInside: { alignSelf: 'flex-start', marginBottom: 15 },
  backButtonText: { fontSize: 16, fontWeight: '600' },
  scrollContent: { flexGrow: 1, justifyContent: 'flex-start', alignItems: 'center', paddingVertical: 20 },
  glassCard: { alignSelf: 'center', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 25, paddingVertical: 18, paddingHorizontal: 28, marginVertical: 18, borderColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1 },
  title: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 15, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  deleteButton: { marginTop: 12 },
  privacidad: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 10 },
  privacidadTextos: { flex: 1 },
  privacidadTitulo: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  privacidadDetalle: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  errorGuardado: { color: '#ffb3bd', fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
  input: {
    width: '100%',
    height: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    color: '#fff',
    fontSize: 15,
  }
});