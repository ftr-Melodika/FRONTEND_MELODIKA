import { test } from 'node:test';
import assert from 'node:assert';
import { amigosParaAgregar, cambiosDelGrupo, grupoLleno, permisosEnGrupo, sePuedeGestionar } from '../../../src/utils/social/grupos.js';

test('grupoLleno: desde 50 integrantes', () => {
  assert.strictEqual(grupoLleno({ totalMiembros: 49 }), false);
  assert.strictEqual(grupoLleno({ totalMiembros: 50 }), true);
  assert.strictEqual(grupoLleno({}), false);
});

test('cambiosDelGrupo: solo lo que cambió, y la descripción se puede borrar', () => {
  const grupo = { nombre: 'Fogón', descripcion: 'Viernes' };
  assert.strictEqual(cambiosDelGrupo(grupo, ' Fogón ', 'Viernes'), null);
  assert.deepStrictEqual(cambiosDelGrupo(grupo, 'Peña', 'Viernes'), { nombre: 'Peña' });
  assert.deepStrictEqual(cambiosDelGrupo(grupo, 'Fogón', '  '), { descripcion: '' });
  assert.strictEqual(cambiosDelGrupo({ nombre: 'Fogón', descripcion: null }, 'Fogón', ''), null);
});

test('sePuedeGestionar: ni uno mismo ni el creador que sigue siendo admin', () => {
  assert.strictEqual(sePuedeGestionar({ id: 'yo', rol: 'admin' }, 'yo'), false);
  assert.strictEqual(sePuedeGestionar({ id: 'a', rol: 'admin', esCreador: true }, 'yo'), false);
  assert.strictEqual(sePuedeGestionar({ id: 'a', rol: 'miembro', esCreador: true }, 'yo'), true);
  assert.strictEqual(sePuedeGestionar({ id: 'a', rol: 'admin' }, 'yo'), true);
});

test('amigosParaAgregar: saca a quienes ya están', () => {
  const amigos = [{ perfil: { id: 'a' } }, { perfil: { id: 'b' } }];
  assert.deepStrictEqual(amigosParaAgregar(amigos, [{ id: 'a' }]), [amigos[1]]);
  assert.deepStrictEqual(amigosParaAgregar(null, null), []);
});

test('cambiosDelGrupo: poner y quitar la foto', () => {
  const grupo = { nombre: 'Fogón', descripcion: null, fotoUrl: 'data:image/jpeg;base64,aaa' };
  assert.strictEqual(cambiosDelGrupo(grupo, 'Fogón', ''), null);
  assert.deepStrictEqual(cambiosDelGrupo(grupo, 'Fogón', '', ''), { fotoUrl: null });
  assert.deepStrictEqual(cambiosDelGrupo(grupo, 'Fogón', '', 'data:image/jpeg;base64,bbb'), { fotoUrl: 'data:image/jpeg;base64,bbb' });
});

test('permisosEnGrupo: lo que dice el backend y, si no lo dice, solo admins', () => {
  assert.deepStrictEqual(permisosEnGrupo({ esAdmin: true }), { admin: true, editar: true, agregar: true, enviar: true, algo: true });
  assert.strictEqual(permisosEnGrupo({ esAdmin: false }).algo, false);
  assert.strictEqual(permisosEnGrupo({ puedeAgregar: true }).algo, true);
  assert.strictEqual(permisosEnGrupo({ puedeEnviar: false }).enviar, false);
});
