// Archivo: tests/utils/cuenta/perfil.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiosDelPerfil } from '../../../src/utils/cuenta/perfil.js';

const GUARDADO = {
  nombre: 'Ana',
  fechaNacimiento: '2010-05-04',
  pais: 'Argentina',
  avatarUrl: 'https://fotos/ana.png',
  genero: 'Femenino',
  esZurdo: false,
};

const formularioIgual = () => ({
  nombre: 'Ana',
  fechaNacimiento: '2010-05-04',
  pais: 'Argentina',
  avatarUrl: 'https://fotos/ana.png',
  genero: 'Femenino',
  esZurdo: false,
});

test('sin cambios devuelve null', () => {
  assert.equal(cambiosDelPerfil(GUARDADO, formularioIgual()), null);
});

test('espacios de más en el nombre no cuentan como cambio', () => {
  assert.equal(cambiosDelPerfil(GUARDADO, { ...formularioIgual(), nombre: '  Ana ' }), null);
});

test('cambiar solo la foto no manda el nombre', () => {
  const cambios = cambiosDelPerfil(GUARDADO, { ...formularioIgual(), avatarUrl: 'https://fotos/nueva.png' });
  assert.deepEqual(cambios, { avatarUrl: 'https://fotos/nueva.png' });
});

test('un nombre nuevo se manda sin espacios', () => {
  assert.deepEqual(cambiosDelPerfil(GUARDADO, { ...formularioIgual(), nombre: ' Ana Laura ' }), { nombre: 'Ana Laura' });
});

test('la fecha va con el nombre que espera el backend', () => {
  const cambios = cambiosDelPerfil(GUARDADO, { ...formularioIgual(), fechaNacimiento: '2011-01-02' });
  assert.deepEqual(cambios, { fecha_nacimiento: '2011-01-02' });
});

test('nombre o fecha vacíos no se mandan', () => {
  assert.equal(cambiosDelPerfil(GUARDADO, { ...formularioIgual(), nombre: '  ', fechaNacimiento: '' }), null);
});

test('vaciar país, foto o género los manda en quitar', () => {
  const cambios = cambiosDelPerfil(GUARDADO, { ...formularioIgual(), pais: '', avatarUrl: '', genero: '' });
  assert.deepEqual(cambios, { quitar: ['pais', 'avatarUrl', 'genero'] });
});

test('completar un dato que estaba vacío lo manda, sin quitar', () => {
  const sinPais = { ...GUARDADO, pais: null };
  assert.deepEqual(cambiosDelPerfil(sinPais, { ...formularioIgual(), pais: 'Uruguay' }), { pais: 'Uruguay' });
});

test('un dato vacío que sigue vacío no se manda', () => {
  const sinGenero = { ...GUARDADO, genero: null };
  assert.equal(cambiosDelPerfil(sinGenero, { ...formularioIgual(), genero: '' }), null);
});

test('modo zurdo se manda solo si cambia', () => {
  assert.deepEqual(cambiosDelPerfil(GUARDADO, { ...formularioIgual(), esZurdo: true }), { esZurdo: true });
  const zurdo = { ...GUARDADO, esZurdo: true };
  assert.deepEqual(cambiosDelPerfil(zurdo, { ...formularioIgual(), esZurdo: false }), { esZurdo: false });
  assert.equal(cambiosDelPerfil(zurdo, { ...formularioIgual(), esZurdo: true }), null);
});

test('varios cambios juntos', () => {
  const cambios = cambiosDelPerfil(GUARDADO, { ...formularioIgual(), pais: 'Chile', avatarUrl: '', esZurdo: true });
  assert.deepEqual(cambios, { pais: 'Chile', esZurdo: true, quitar: ['avatarUrl'] });
});
