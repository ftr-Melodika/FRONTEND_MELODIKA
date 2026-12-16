import { test } from 'node:test';
import assert from 'node:assert';
import { valoresInicialesPerfil, datosDePerfil, cambiosDePerfil, cumpleEdadMinima } from '../../src/utils/formularioPerfil.js';

const INICIALES = { nombre: 'Ana', fechaNacimiento: '2008-01-02', pais: 'Argentina', fotoUrl: 'data:x', genero: 'F', esZurdo: false };

test('al editar, lo que no se tocó no viaja', () => {
  assert.deepStrictEqual(cambiosDePerfil(INICIALES, INICIALES), {});
});

test('al editar viaja solo lo cambiado', () => {
  assert.deepStrictEqual(cambiosDePerfil({ ...INICIALES, pais: 'Chile' }, INICIALES), { pais: 'Chile' });
});

test('al editar, el nombre y el modo zurdo viajan solo si cambiaron', () => {
  assert.deepStrictEqual(cambiosDePerfil({ ...INICIALES, nombre: ' Ana María ', esZurdo: true }, INICIALES), { nombre: 'Ana María', esZurdo: true });
});

test('al editar, la fecha cambiada sí viaja', () => {
  assert.deepStrictEqual(cambiosDePerfil({ ...INICIALES, fechaNacimiento: '2000-05-06' }, INICIALES), { fecha_nacimiento: '2000-05-06' });
});

test('edad mínima: 13 años cumplidos hasta hoy', () => {
  const hoy = new Date(2026, 11, 9);
  assert.ok(cumpleEdadMinima('2013-12-09', hoy));
  assert.ok(cumpleEdadMinima('2000-01-31', hoy));
  assert.ok(!cumpleEdadMinima('2013-12-10', hoy));
  assert.ok(!cumpleEdadMinima('2020-05-05', hoy));
});

test('edad mínima: quien nació un 29/2 cumple el 1/3 en años no bisiestos', () => {
  assert.ok(!cumpleEdadMinima('2012-02-29', new Date(2025, 1, 28)));
  assert.ok(cumpleEdadMinima('2012-02-29', new Date(2025, 2, 1)));
});

test('al vaciar un campo va en quitar, no como null', () => {
  const valores = { ...INICIALES, fotoUrl: '', genero: '', pais: '' };
  assert.deepStrictEqual(cambiosDePerfil(valores, INICIALES), { quitar: ['avatarUrl', 'genero', 'pais'] });
});

test('lo que ya estaba vacío y sigue vacío no se pide quitar', () => {
  const sinNada = { ...INICIALES, fotoUrl: '', genero: '', pais: '' };
  assert.deepStrictEqual(cambiosDePerfil(sinNada, sinNada), {});
});

test('sin perfil el formulario arranca vacío', () => {
  assert.deepStrictEqual(valoresInicialesPerfil(undefined), {
    nombre: '', username: '', fechaNacimiento: '', pais: '', fotoUrl: '', genero: '', esZurdo: false,
  });
});

test('al editar arranca con lo que tiene el perfil', () => {
  const perfil = { nombre: 'Ana', username: 'ana', fechaNacimiento: '2008-01-02', pais: null, avatarUrl: 'data:x', genero: 'F', esZurdo: true };
  assert.deepStrictEqual(valoresInicialesPerfil(perfil), {
    nombre: 'Ana', username: 'ana', fechaNacimiento: '2008-01-02', pais: '', fotoUrl: 'data:x', genero: 'F', esZurdo: true,
  });
});

test('zurdo solo si el perfil lo dice con true', () => {
  assert.strictEqual(valoresInicialesPerfil({ esZurdo: 'true' }).esZurdo, false);
});

test('al backend van los textos recortados y los opcionales vacíos como null, sin el username', () => {
  const valores = { nombre: ' Ana ', username: 'ana', fechaNacimiento: '2008-01-02', pais: '  ', fotoUrl: '', genero: '', esZurdo: false };
  assert.deepStrictEqual(datosDePerfil(valores), {
    nombre: 'Ana', fecha_nacimiento: '2008-01-02', pais: null, avatarUrl: null, genero: null, esZurdo: false,
  });
});

test('al backend van los opcionales completos', () => {
  const valores = { nombre: 'Ana', fechaNacimiento: '2008-01-02', pais: ' Argentina ', fotoUrl: ' data:x ', genero: 'F', esZurdo: true };
  assert.deepStrictEqual(datosDePerfil(valores), {
    nombre: 'Ana', fecha_nacimiento: '2008-01-02', pais: 'Argentina', avatarUrl: 'data:x', genero: 'F', esZurdo: true,
  });
});
