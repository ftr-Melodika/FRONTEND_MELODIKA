import { test } from 'node:test';
import assert from 'node:assert';
import {
  ruidoMedido, guardarRuido, salirDePrimerPlano, volverAPrimerPlano,
  MS_VIGENCIA_RUIDO, MS_SEGUNDO_PLANO_VENCE,
} from '../../../../src/utils/musica/microfono/ruidoAmbiente.js';

const RUIDO = { perfil: new Float64Array(4), sampleRate: 48000 };
const T = 1_000_000;

test('ruidoAmbiente: empieza sin nada medido', () => {
  assert.strictEqual(ruidoMedido(), null);
});

test('ruidoAmbiente: guarda lo último medido y se borra al guardar sin ruido', () => {
  guardarRuido(null);
  guardarRuido(RUIDO);
  assert.strictEqual(ruidoMedido(), RUIDO);
  guardarRuido(undefined);
  assert.strictEqual(ruidoMedido(), null);
});

test('ruidoAmbiente: vence a los 5 minutos sin renovarse', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  guardarRuido(RUIDO, T);
  assert.strictEqual(ruidoMedido(T + MS_VIGENCIA_RUIDO - 1), RUIDO);
  assert.strictEqual(ruidoMedido(T + MS_VIGENCIA_RUIDO), null);
});

test('ruidoAmbiente: renovarla corre el vencimiento', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  guardarRuido(RUIDO, T);
  guardarRuido(RUIDO, T + MS_VIGENCIA_RUIDO - 1000);
  assert.strictEqual(ruidoMedido(T + MS_VIGENCIA_RUIDO + 1000), RUIDO);
});

test('ruidoAmbiente: guardar tarde algo viejo no lo hace más nuevo', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  guardarRuido(RUIDO, T);
  guardarRuido({ ...RUIDO }, T - 1000);
  assert.strictEqual(ruidoMedido(T), RUIDO);
});

test('ruidoAmbiente: un rato corto en segundo plano no la vence', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  guardarRuido(RUIDO, T);
  salirDePrimerPlano(T);
  volverAPrimerPlano(T + MS_SEGUNDO_PLANO_VENCE);
  assert.strictEqual(ruidoMedido(T + MS_SEGUNDO_PLANO_VENCE), RUIDO);
});

test('ruidoAmbiente: más de un minuto en segundo plano la vence, y lo escuchado antes no vuelve', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  guardarRuido(RUIDO, T);
  salirDePrimerPlano(T);
  salirDePrimerPlano(T + 30_000); // 'inactive' y después 'background': cuenta desde la primera
  const vuelta = T + MS_SEGUNDO_PLANO_VENCE + 1;
  volverAPrimerPlano(vuelta);
  assert.strictEqual(ruidoMedido(vuelta), null);
  guardarRuido(RUIDO, T);
  assert.strictEqual(ruidoMedido(vuelta), null);
  guardarRuido(RUIDO, vuelta + 10);
  assert.strictEqual(ruidoMedido(vuelta + 10), RUIDO);
});
