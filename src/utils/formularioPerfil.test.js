import { test } from 'node:test';
import assert from 'node:assert';
import { valoresInicialesPerfil, datosDePerfil, cambiosDePerfil } from './formularioPerfil.js';

const INICIALES = { nombre: 'Ana', fechaNacimiento: '2008-01-02', pais: 'Argentina', fotoUrl: 'data:x', genero: 'F', esZurdo: false };
const SIEMPRE = { nombre: 'Ana', fecha_nacimiento: '2008-01-02', esZurdo: false };

test('al editar, lo que no se tocó (foto, género y país) no viaja', () => {
  assert.deepStrictEqual(cambiosDePerfil(INICIALES, INICIALES), SIEMPRE);
});

test('al editar viaja solo lo cambiado', () => {
  assert.deepStrictEqual(cambiosDePerfil({ ...INICIALES, pais: 'Chile' }, INICIALES), { ...SIEMPRE, pais: 'Chile' });
});

test('al vaciar un campo va en quitar, no como null', () => {
  const valores = { ...INICIALES, fotoUrl: '', genero: '', pais: '' };
  assert.deepStrictEqual(cambiosDePerfil(valores, INICIALES), { ...SIEMPRE, quitar: ['avatarUrl', 'genero', 'pais'] });
});

test('lo que ya estaba vacío y sigue vacío no se pide quitar', () => {
  const sinNada = { ...INICIALES, fotoUrl: '', genero: '', pais: '' };
  assert.deepStrictEqual(cambiosDePerfil(sinNada, sinNada), SIEMPRE);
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
