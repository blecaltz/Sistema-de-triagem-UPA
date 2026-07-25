import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  cadastrarPaciente,
  listarPacientes,
  buscarPorId,
  atualizarPaciente,
  limparPacientes,
  buscarPorCpf,
} from '../src/pacientes/pacienteService.js';

const base = {
  nome: 'Maria Silva',
  idade: 30,
  cpf: '529.982.247-25',
  telefone: '(11) 91234-5678',
  email: 'maria@email.com',
  sintomas: ['dor leve'],
};

describe('Cadastro de pacientes (R01)', () => {
  beforeEach(() => {
    limparPacientes();
  });

  it('cadastra paciente com prioridade calculada', () => {
    const p = cadastrarPaciente(base);
    assert.equal(p.nome, 'Maria Silva');
    assert.equal(p.prioridade, 4);
    assert.equal(p.status, 'aguardando');
    assert.equal(listarPacientes().length, 1);
  });

  it('busca por id', () => {
    const p = cadastrarPaciente(base);
    const encontrado = buscarPorId(p.id);
    assert.ok(encontrado);
    assert.equal(encontrado?.cpf, base.cpf);
  });

  it('atualiza dados parcialmente (Partial)', () => {
    const p = cadastrarPaciente(base);
    const atualizado = atualizarPaciente(p.id, { telefone: '11999999999' });
    assert.equal(atualizado.telefone, '11999999999');
    assert.equal(atualizado.nome, 'Maria Silva');
  });

  it('reclassifica ao atualizar sintomas', () => {
    const p = cadastrarPaciente(base);
    const atualizado = atualizarPaciente(p.id, {
      sintomas: ['inconsciente'],
    });
    assert.equal(atualizado.prioridade, 1);
  });

  it('impede CPF duplicado', () => {
    cadastrarPaciente(base);
    assert.throws(() => cadastrarPaciente(base), /CPF/);
  });

  it('rejeita dados inválidos', () => {
    assert.throws(
      () =>
        cadastrarPaciente({
          ...base,
          email: 'invalido',
        }),
      /E-mail/,
    );
  });

  it('busca por CPF', () => {
    cadastrarPaciente(base);
    assert.ok(buscarPorCpf('52998224725'));
  });
});
