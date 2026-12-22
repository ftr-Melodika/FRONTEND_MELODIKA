// Archivo: src/components/form/MensajeForm.js
// Pantalla de formulario compartida por Dar feedback, Reportar errores y Contacto.
// El resultado se muestra en la propia pantalla para que se vea igual en celular y en web.
import { useContext, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../ui/Background';
import { Button } from '../ui/Button';
import { InputField } from './campos/InputField';
import { FormScroll } from './FormScroll';
import { CampoTexto } from './CampoTexto';
import { ScreenHeader } from '../ui/ScreenHeader';
import { Chips } from '../ui/Pestanas';
import { AuthContext } from '../../context/AuthContext';
import { useServicioMensajes } from '../../hooks/useServicios';
import { esEmailValido } from '../../utils/cuenta/email';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const MINIMO_CARACTERES = 10;
const MAXIMO_CARACTERES = 2000;

// pedirContacto: agrega los campos Nombre y Email antes de la consulta
export function MensajeForm({ titulo, tipo, intro, etiquetaCategoria, categorias, placeholder, textoExito, pedirContacto = false }) {
  const mensajesService = useServicioMensajes();
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  const [categoria, setCategoria] = useState(categorias[0]);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const largo = mensaje.trim().length;

  const handleEnviar = async () => {
    if (pedirContacto) {
      if (!nombre.trim()) {
        setResultado({ ok: false, texto: 'Ingresá tu nombre.' });
        return;
      }
      if (!esEmailValido(email)) {
        setResultado({ ok: false, texto: 'Ingresá un email válido.' });
        return;
      }
    }
    // El mensaje se manda a nombre del perfil: sin uno elegido (por ejemplo, si se cerró la sesión) no se puede
    if (!perfil?.id) {
      setResultado({ ok: false, texto: 'Elegí un perfil para poder mandarnos tu mensaje.' });
      return;
    }
    if (largo < MINIMO_CARACTERES) {
      setResultado({ ok: false, texto: `Contanos un poco más (mínimo ${MINIMO_CARACTERES} caracteres).` });
      return;
    }
    setEnviando(true);
    setResultado(null);
    try {
      const datos = { tipo, categoria, mensaje: mensaje.trim() };
      if (pedirContacto) {
        datos.nombre = nombre.trim();
        datos.email = email.trim();
      }
      await mensajesService.enviar(perfil.id, datos);
      setMensaje('');
      setResultado({ ok: true, texto: textoExito });
    } catch (error) {
      setResultado({ ok: false, texto: error.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title={titulo} />
        <FormScroll contentContainerStyle={styles.scroll}>
          <Text style={styles.intro}>{intro}</Text>

          <Text style={styles.etiqueta}>{etiquetaCategoria}</Text>
          <Chips opciones={categorias} activa={categoria} onElegir={setCategoria} />

          {pedirContacto && (
            <>
              <InputField
                placeholder="Nombre"
                value={nombre}
                onChangeText={(t) => { setNombre(t); setResultado(null); }}
                autoCapitalize="words"
                autoComplete="name"
              />
              <InputField
                placeholder="Email"
                value={email}
                onChangeText={(t) => { setEmail(t); setResultado(null); }}
                keyboardType="email-address"
                autoComplete="email"
              />
            </>
          )}

          <CampoTexto
            style={styles.textarea}
            placeholder={placeholder}
            placeholderTextColor="rgba(255, 255, 255, 0.7)"
            value={mensaje}
            onChangeText={(texto) => { setMensaje(texto); setResultado(null); }}
            maxLength={MAXIMO_CARACTERES}
            multiline
            textAlignVertical="top"
          />
          <Text style={styles.contador}>{mensaje.length} / {MAXIMO_CARACTERES}</Text>

          {!!resultado && (
            <Text style={[styles.resultado, resultado.ok ? styles.exito : styles.error]}>{resultado.texto}</Text>
          )}

          <Button title="Enviar" onPress={handleEnviar} loading={enviando} />
        </FormScroll>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  scroll: { paddingBottom: 20 },
  intro: { color: 'rgba(255,255,255,0.85)', fontSize: 15, lineHeight: 21, marginBottom: 14 },
  etiqueta: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  textarea: { minHeight: 120, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, padding: 12, color: '#fff', fontSize: 15 },
  contador: { color: 'rgba(255,255,255,0.6)', fontSize: 11, textAlign: 'right', marginTop: 4 },
  resultado: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  exito: { color: COLORES.verde },
  error: { color: COLORES.rosa },
});
