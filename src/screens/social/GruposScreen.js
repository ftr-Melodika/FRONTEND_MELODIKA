// Archivo: src/screens/social/GruposScreen.js
// Dos apartados: los grupos en los que estás y crear uno nuevo.
// A un grupo solo se entra cuando alguien de adentro te agrega. En Mis grupos se puede buscar
// por el nombre del grupo o de otro integrante.
import { useContext, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { InputField } from '../../components/form/campos/InputField';
import { useTextoDemorado } from '../../hooks/ui/useTextoDemorado';
import { CrearGrupo } from '../../components/grupos/CrearGrupo';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { AuthContext } from '../../context/AuthContext';
import { ListaSkeleton } from '../../components/ui/Skeleton';
import { EstadoVacio } from '../../components/ui/EstadoLista';
import { Pestanas } from '../../components/ui/Pestanas';
import { useMisGrupos, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';

const APARTADOS = [
  { id: 'mios', titulo: 'Mis grupos' },
  { id: 'crear', titulo: 'Crear grupo' },
];

const fotoDeGrupo = (grupo) => <AvatarUsuario nombre={grupo.nombre} foto={grupo.fotoUrl} />;

const MAXIMO_BUSQUEDA = 100; // El backend no acepta textos más largos

const textoMiembros = (n) => `${n ?? 0} ${n === 1 ? 'miembro' : 'miembros'}`;

function MisGrupos({ miId, onAbrir, onCrear }) {
  // Con caché: si ya se vieron, aparecen al instante y se actualizan en segundo plano
  const [texto, setTexto] = useState('');
  const buscado = useTextoDemorado(texto.trim());
  const consulta = useMisGrupos(miId, buscado);
  useActualizarAlEnfocar(consulta);
  const grupos = consulta.data ?? [];
  const cargando = consulta.isPending;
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
    contenido = (
      <View style={styles.errorCaja}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Reintentar" variant="secondary" onPress={() => consulta.refetch()} style={styles.errorBoton} />
      </View>
    );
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
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.fila} onPress={() => onAbrir(item)} activeOpacity={0.7} accessibilityRole="button">
            {fotoDeGrupo(item)}
            <View style={styles.textos}>
              <Text style={styles.nombre} numberOfLines={1}>{item.nombre}</Text>
              <Text style={styles.detalle} numberOfLines={1}>
                {item.ultimoMensaje
                  ? `${item.ultimoMensaje.remitenteNombre || 'Usuario'}: ${item.ultimoMensaje.contenido}`
                  : 'Todavía no hay mensajes'}
              </Text>
            </View>
            <Text style={styles.miembros}>{textoMiembros(item.totalMiembros)}</Text>
          </TouchableOpacity>
        )}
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

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title="Grupos" />

        <Pestanas opciones={APARTADOS} activa={apartado} onElegir={setApartado} />

        {apartado === 'mios' && <MisGrupos miId={miId} onAbrir={abrirGrupo} onCrear={() => setApartado('crear')} />}
        {apartado === 'crear' && <CrearGrupo miId={miId} onCreado={abrirGrupo} />}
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
  miembros: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginVertical: 8 },
  errorCaja: { alignItems: 'center' },
  errorBoton: { width: 220, marginTop: 12 },
});
