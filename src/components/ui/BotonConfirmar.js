// Archivo: src/components/ui/BotonConfirmar.js
// Un botón que pide un segundo toque antes de hacer algo que no se deshace.
// Quién está por confirmar lo guarda quien lo usa: así puede haber uno solo a la vez.
import { Button } from './Button';

// - onPedir(): primer toque. onConfirmar(): segundo toque.
// - onCancelar (opcional): agrega un "Cancelar" al confirmar, después del botón o antes (cancelarPrimero).
// - variant: aspecto antes del primer toque; al confirmar siempre es "danger".
export function BotonConfirmar({
  confirmando, onPedir, onConfirmar, onCancelar, cancelarPrimero = false,
  titulo, tituloConfirmar, variant = 'danger', loading, disabled, tamano, style,
}) {
  const comunes = { loading, disabled, tamano, style };
  if (!confirmando) return <Button title={titulo} variant={variant} onPress={onPedir} {...comunes} />;

  const confirmar = <Button key="confirmar" title={tituloConfirmar} variant="danger" onPress={onConfirmar} {...comunes} />;
  if (!onCancelar) return confirmar;

  const cancelar = <Button key="cancelar" title="Cancelar" variant="secondary" onPress={onCancelar} disabled={loading} tamano={tamano} style={style} />;
  return cancelarPrimero ? <>{cancelar}{confirmar}</> : <>{confirmar}{cancelar}</>;
}
