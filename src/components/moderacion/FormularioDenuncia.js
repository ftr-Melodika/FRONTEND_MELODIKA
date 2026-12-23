// Archivo: src/components/moderacion/FormularioDenuncia.js
// Motivo, detalle opcional y envío de una denuncia (de un mensaje o de una persona).
import { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { InputField } from '../form/campos/InputField';
import { DIAS_COPIA_DENUNCIA, MAXIMO_DETALLE_DENUNCIA, MOTIVOS_DENUNCIA } from '../../utils/social/moderacion';
import { Text } from '../ui/Texto';

export function FormularioDenuncia({ enviando, ocupado, onEnviar }) {
  const [motivo, setMotivo] = useState(null);
  const [detalle, setDetalle] = useState('');

  return (
    <>
      <View style={styles.motivos} accessibilityRole="radiogroup">
        {MOTIVOS_DENUNCIA.map(({ id, titulo }) => (
          <TouchableOpacity
            key={id}
            style={[styles.motivo, motivo === id && styles.motivoActivo]}
            onPress={() => setMotivo(id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: motivo === id }}
            activeOpacity={0.8}
          >
            <Text style={styles.motivoTexto}>{titulo}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <InputField
        placeholder="Contanos más (opcional)"
        value={detalle}
        onChangeText={setDetalle}
        maxLength={MAXIMO_DETALLE_DENUNCIA}
        autoCapitalize="sentences"
        autoCorrect
      />
      <Text style={styles.ayuda}>Guardamos una copia de lo que denunciás durante {DIAS_COPIA_DENUNCIA} días para revisarlo.</Text>
      <Button
        title="Enviar denuncia"
        variant="danger"
        onPress={() => onEnviar(motivo, detalle.trim())}
        loading={enviando}
        disabled={!motivo || ocupado}
      />
    </>
  );
}

const styles = StyleSheet.create({
  motivos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  motivo: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  motivoActivo: { backgroundColor: 'rgba(255,179,189,0.25)', borderColor: '#ffb3bd' },
  motivoTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  ayuda: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 },
});
