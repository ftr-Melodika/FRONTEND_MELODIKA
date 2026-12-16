import { test } from 'node:test';
import assert from 'node:assert';
import { estadoDesdeMenu } from '../../src/utils/navegacion.js';

const INICIO = { key: 'Home-1', name: 'Home' };

test('estadoDesdeMenu: queda Inicio + la pantalla elegida y se conserva el Inicio abierto', () => {
  const estado = estadoDesdeMenu([INICIO, { key: 'Grupos-1', name: 'Grupos' }, { key: 'GrupoChat-1', name: 'GrupoChat' }], 'Ranking');
  assert.strictEqual(estado.index, 1);
  assert.strictEqual(estado.routes[0], INICIO);
  assert.strictEqual(estado.routes[1].name, 'Ranking');
});

test('estadoDesdeMenu: si no había Inicio lo agrega debajo y pasa los parámetros', () => {
  const params = { perfilAEditar: { id: 'p1' } };
  const estado = estadoDesdeMenu([{ name: 'InvitacionAmigo' }], 'EditUser', params);
  assert.deepStrictEqual(estado.routes, [{ name: 'Home' }, { name: 'EditUser', params }]);
});

test('estadoDesdeMenu: ir a Inicio deja solo Inicio', () => {
  const estado = estadoDesdeMenu([INICIO, { name: 'Logros' }], 'Home');
  assert.strictEqual(estado.index, 0);
  assert.deepStrictEqual(estado.routes, [INICIO]);
});
