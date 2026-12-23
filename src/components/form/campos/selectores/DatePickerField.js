// Archivo: src/components/form/campos/selectores/DatePickerField.js
import { createElement, useState } from 'react';
import { ORIENTACIONES_MODAL } from '../../../../theme/cortina';
import { COLORES } from '../../../../theme/colores';
import { View, Platform, TouchableOpacity, StyleSheet, Modal, Pressable } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SelectField } from './SelectField';
import { Text } from '../../../ui/Texto';
import { FUENTE_TITULO } from '../../../../theme/fuentes';

// initialValue (opcional): fecha inicial en formato AAAA-MM-DD, para pantallas de edición
function parsearISO(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

const aISO = (fecha) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

const FECHA_MINIMA_WEB = '1900-01-01';

// Web: DateTimePicker no existe ahí (no dibuja nada), así que se usa el selector de fecha del navegador.
// Mientras se escribe, el navegador manda fechas a medias (año 0002): se avisa solo si es válida.
function FechaWeb({ onDateChange, initialValue }) {
  const [valor, setValor] = useState((initialValue || '').slice(0, 10));
  return createElement('input', {
    type: 'date',
    'aria-label': 'Fecha de nacimiento',
    value: valor,
    min: FECHA_MINIMA_WEB,
    max: aISO(new Date()),
    onChange: (evento) => {
      const { value, validity } = evento.target;
      setValor(value);
      onDateChange(validity.valid ? value : '');
    },
    style: ESTILO_FECHA_WEB,
  });
}

export function DatePickerField(props) {
  return Platform.OS === 'web' ? <FechaWeb {...props} /> : <FechaNativa {...props} />;
}

function FechaNativa({ onDateChange, initialValue }) {
  const fechaInicial = parsearISO(initialValue);
  // Sin fecha guardada arranca en hoy: no se sugiere una edad (pedido de edad neutral, ver EDAD_MINIMA)
  const [date, setDate] = useState(fechaInicial || new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [birthdayLabel, setBirthdayLabel] = useState(
    fechaInicial
      ? `${String(fechaInicial.getDate()).padStart(2, '0')}/${String(fechaInicial.getMonth() + 1).padStart(2, '0')}/${fechaInicial.getFullYear()}`
      : 'Seleccionar fecha de nacimiento'
  );

  // Muestra la fecha elegida (DD/MM/AAAA) y se la avisa al formulario (AAAA-MM-DD)
  const confirmarFecha = (fecha) => {
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const anio = fecha.getFullYear();
    setBirthdayLabel(`${dia}/${mes}/${anio}`);
    onDateChange(`${anio}-${mes}-${dia}`);
  };

  // Android: el diálogo del sistema se cierra solo al elegir (cancelar llega por onDismiss)
  const elegirEnAndroid = (event, selectedDate) => {
    setShowDatePicker(false);
    setDate(selectedDate);
    confirmarFecha(selectedDate);
  };

  // iOS: el picker tipo spinner emite cambios continuos. Solo actualizamos la fecha
  // localmente y esperamos a que el usuario confirme (botón "Aceptar").
  const elegirEnIOS = (event, selectedDate) => setDate(selectedDate);

  return (
    <View style={{ width: '100%' }}>
      <SelectField
        label={birthdayLabel !== 'Seleccionar fecha de nacimiento' ? birthdayLabel : 'Fecha de nacimiento'}
        value={birthdayLabel !== 'Seleccionar fecha de nacimiento' ? birthdayLabel : ''}
        onPress={() => setShowDatePicker(true)}
        isOpen={showDatePicker}
      />
      {/* Android: el diálogo del sistema */}
      {showDatePicker && Platform.OS !== 'ios' && (
        <DateTimePicker value={date} mode="date" display="default" maximumDate={new Date()} onValueChange={elegirEnAndroid} onDismiss={() => setShowDatePicker(false)} />
      )}
      {/* iOS: la ruedita va en una tarjeta blanca encima del formulario. Dentro del formulario se veía
          transparente (sobre el fondo de la app, con letras oscuras que casi no se leían) */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
          supportedOrientations={ORIENTACIONES_MODAL}
        >
          <View style={styles.iosFondo}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowDatePicker(false)} accessibilityLabel="Cancelar" />
            <View style={styles.iosTarjeta}>
              <Text style={styles.iosTitulo}>Fecha de nacimiento</Text>
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                onValueChange={elegirEnIOS}
                themeVariant="light"
                textColor="#222"
                locale="es-AR"
                style={styles.iosPicker}
              />
              <View style={styles.iosActions}>
                <TouchableOpacity onPress={() => { setShowDatePicker(false); }} style={styles.iosButton}>
                  <Text style={styles.iosButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                  // Confirmar selección iOS
                  confirmarFecha(date || new Date());
                  setShowDatePicker(false);
                 }} style={[styles.iosButton, styles.iosConfirm]}>
                  <Text style={[styles.iosButtonText, styles.iosConfirmText]}>Aceptar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// Es un <input> del navegador, no un componente de React Native: mismo aspecto que SelectField
const ESTILO_FECHA_WEB = {
  width: '100%',
  minHeight: 44,
  boxSizing: 'border-box',
  padding: '0 12px',
  marginBottom: 10,
  color: '#fff',
  colorScheme: 'dark',
  fontSize: 15,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  backgroundColor: 'rgba(255, 255, 255, 0.15)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: 10,
};

const styles = StyleSheet.create({
  iosFondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  iosTarjeta: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 16, paddingTop: 12, paddingBottom: 6, paddingHorizontal: 12 },
  iosTitulo: { fontSize: 16, fontWeight: 'bold', fontFamily: FUENTE_TITULO, color: COLORES.tarjeta, textAlign: 'center' },
  iosPicker: { alignSelf: 'stretch', height: 180 },
  iosActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  iosButton: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  iosButtonText: { color: '#555', fontSize: 16 },
  iosConfirm: { backgroundColor: 'transparent' },
  iosConfirmText: { color: '#7d5bd6', fontWeight: '700' }
});