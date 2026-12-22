// Archivo: src/screens/social/GruposScreen.js
// Dos apartados: los grupos en los que estás y crear uno nuevo.
// A un grupo solo se entra cuando alguien de adentro te agrega. En Mis grupos se puede buscar
// por el nombre del grupo o de otro integrante.
import { useContext, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { InputField } from '../../components/form/campos/InputField';
import { useTextoDemorado } from '../../hooks/ui/useTextoDemorado';
import { CrearGrupo } from '../../components/grupos/CrearGrupo';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { AuthContext } from '../../context/AuthContext';
import { ListaSkeleton } from '../../components/ui/estados/Skeleton';
import { EstadoVacio } from '../../components/ui/estados/EstadoLista';
import { Pestanas } from '../../components/ui/Pestanas';
import { useMisGrupos, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { vistaPrevia } from '../../utils/social/mensajesChat';
import { hayMensajeNuevo } from '../../utils/social/gruposVistos';
import { useGruposVistos } from '../../hooks/social/useGruposVistos';
import { Text } from '../../components/ui/Texto';

const APARTADOS = [
  { id: 'mios', titulo: 'Mis grupos' },
  { id: 'crear', titulo: 'Crear grupo' },
];

const fotoDeGrupo = (grupo) => <AvatarUsuario nombre={grupo.nombre} foto={grupo.fotoUrl} />;

const INTERVALO_GRUPOS_MS = 15000; // Los mensajes nuevos aparecen solos
const MAXIMO_BUSQUEDA = 100; // El backend no acepta textos más largos

const textoMiembros = (n) => `${n ?? 0} ${n === 1 ? 'miembro' : 'miembros'}`;

function MisGrupos({ miId, onAbrir, onCrear }) {
  // Con caché: si ya se vieron, aparecen al instante y se actualizan en segundo plano
  const [texto, setTexto] = useState('');
  const buscado = useTextoDemorado(texto.trim());
  const enfocada = useIsFocused();
  const consulta = useMisGrupos(miId, buscado, { intervalo: enfocada ? INTERVALO_GRUPOS_MS : false });
  const vistos = useGruposVistos(miId, buscado ? undefined : consulta.data);
  useActualizarAlEnfocar(consulta);
  const grupos = consulta.data ?? [];
  const cargando = !!miId && consulta.isPending; // Sin perfil la consulta no arranca
  const error = mensajeError(consulta);

  const sinGrupos = !cargando && !error && grupos.length === 0 && !buscado;
  // Sin ningún grupo no hay nada que buscar
  if (sinGrupos && !texto) {
    return (
      <EstadoVacio
        texto="Todavía no estás en ningún grupo. Creá uno o pedile a un amigo que te agregue."
        accion={{ titulo: 'Crear grupo', onPress: onCrear }}
      />
    );
  }

  let contenido;
  if (error) {
    contenido = <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />;
  } else if (cargando) contenido = <ListaSkeleton cantidad={4} alto={62} />;
  else if (grupos.length === 0) contenido = <EstadoVacio texto={`Ningún grupo coincide con “${buscado}”.`} />;
  else {
    contenido = (
      <FlatList
        data={grupos}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(g) => String(g.id)}
        contentContainerStyle={styles.lista}
        initialNumToRender={10}
        windowSize={5}
        extraData={vistos}
        renderItem={({ item }) => {
          const hayNuevo = hayMensajeNuevo(item, vistos);
          return (
          <TouchableOpacity style={styles.fila} onPress={() => onAbrir(item)} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={hayNuevo ? `${item.nombre}, mensaje nuevo` : undefined}>
            {fotoDeGrupo(item)}
            <View style={styles.textos}>
              <Text style={styles.nombre} numberOfLines={1}>{item.nombre}</Text>
              <Text style={[styles.detalle, hayNuevo && styles.detalleNuevo]} numberOfLines={1}>
                {vistaPrevia(item.ultimoMensaje)}
              </Text>
            </View>
            {hayNuevo && <View style={styles.punto} />}
            <Text style={styles.miembros}>{textoMiembros(item.totalMiembros)}</Text>
          </TouchableOpacity>
          );
        }}
      />
    );
  }

  return (
    <View style={styles.flex}>
      <InputField
        placeholder="Buscar por grupo o integrante"
        value={texto}
        onChangeText={setTexto}
        maxLength={MAXIMO_BUSQUEDA}
        returnKeyType="search"
      />
      {contenido}
    </View>
  );
}

export function GruposScreen({ navigation }) {
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  const [apartado, setApartado] = useState('mios');
  const miId = perfil?.id;

  const abrirGrupo = (grupo) => navigation.navigate('GrupoChat', { grupoId: grupo.id, nombre: grupo.nombre });
  // Al volver del chat se ve la lista con el grupo nuevo, no el formulario vacío
  const alCrearGrupo = (grupo) => {
    setApartado('mios');
    abrirGrupo(grupo);
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title="Grupos" />

        <Pestanas opciones={APARTADOS} activa={apartado} onElegir={setApartado} />

        {apartado === 'mios' && <MisGrupos miId={miId} onAbrir={abrirGrupo} onCrear={() => setApartado('crear')} />}
        {apartado === 'crear' && <CrearGrupo miId={miId} onCreado={alCrearGrupo} />}
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, padding: 20 },
  lista: { paddingBottom: 20 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  detalleNuevo: { color: '#fff', fontWeight: 'bold' },
  punto: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#ff4d67', borderWidth: 1.5, borderColor: '#fff' },
  miembros: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
});
