import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  validarCpf,
  validarTelefone,
  validarEmail,
  validarDadosCadastro,
} from '../src/validacoes/validadores.js';

describe('Validadores (RA01)', () => {
  it('aceita CPF formatado válido', () => {
    assert.equal(validarCpf('529.982.247-25'), true);
  });

  it('aceita CPF só com dígitos válido', () => {
    assert.equal(validarCpf('52998224725'), true);
  });

  it('rejeita CPF com dígitos iguais', () => {
    assert.equal(validarCpf('111.111.111-11'), false);
  });

  it('rejeita CPF com formato inválido', () => {
    assert.equal(validarCpf('123'), false);
  });

  it('valida telefone brasileiro', () => {
    assert.equal(validarTelefone('(11) 91234-5678'), true);
    assert.equal(validarTelefone('11912345678'), true);
    assert.equal(validarTelefone('abc'), false);
  });

  it('valida e-mail', () => {
    assert.equal(validarEmail('ana@email.com'), true);
    assert.equal(validarEmail('invalido@'), false);
  });

  it('retorna erros consolidados no cadastro', () => {
    const resultado = validarDadosCadastro({
      nome: 'Al',
      idade: -1,
      cpf: '000',
      telefone: 'x',
      email: 'x',
      sintomas: [],
    });
    assert.equal(resultado.valido, false);
    assert.ok(resultado.erros.length >= 4);
  });
});
