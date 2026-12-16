import { test } from 'node:test';
import assert from 'node:assert';
import { leerCampoActivo, publicarCampo, soltarCampo, suscribirCampoActivo, vistaDelCampo } from '../../src/utils/campoActivo.js';

test('campo activo: avisa los cambios y solo suelta el que sigue activo', () => {
  let avisos = 0;
  const dejarDeEscuchar = suscribirCampoActivo(() => { avisos += 1; });

  publicarCampo('a', { valor: 'hola' });
  publicarCampo('b', { valor: 'chau' });
  soltarCampo('a'); // el viejo no pisa al nuevo
  assert.strictEqual(leerCampoActivo().id, 'b');
  soltarCampo('b');
  assert.strictEqual(leerCampoActivo(), null);
  assert.strictEqual(avisos, 3);

  dejarDeEscuchar();
  publicarCampo('c', { valor: '' });
  assert.strictEqual(avisos, 3);
  soltarCampo('c');
});

test('vistaDelCampo: renglón único, contraseña oculta y pista si está vacío', () => {
  assert.deepStrictEqual(vistaDelCampo({ valor: 'uno\n\ndos' }), { texto: 'uno dos', vacio: false });
  assert.deepStrictEqual(vistaDelCampo({ valor: 'abc', secreto: true }), { texto: '•••', vacio: false });
  assert.deepStrictEqual(vistaDelCampo({ valor: '', placeholder: 'Nombre' }), { texto: 'Nombre', vacio: true });
  assert.deepStrictEqual(vistaDelCampo({}), { texto: '', vacio: true });
});
