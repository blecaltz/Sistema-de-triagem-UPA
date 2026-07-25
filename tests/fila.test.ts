import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  cadastrarPaciente,
  limparPacientes,
} from '../src/pacientes/pacienteService.js';
import {
  obterFila,
  chamarProximo,
  ordenarFila,
  tamanhoFila,
} from '../src/fila/filaAtendimento.js';
import { listarPacientes } from '../src/pacientes/pacienteService.js';

describe('Fila de atendimento (R03)', () => {
  beforeEach(() => {
    limparPacientes();
  });

  it('ordena por prioridade (menor número primeiro)', () => {
    cadastrarPaciente({
      nome: 'Leve',
      idade: 20,
      cpf: '529.982.247-25',
      telefone: '11912345678',
      email: 'leve@email.com',
      sintomas: ['resfriado'],
    });

    cadastrarPaciente({
      nome: 'Grave',
      idade: 40,
      cpf: '390.533.447-05',
      telefone: '11912345679',
      email: 'grave@email.com',
      sintomas: ['inconsciente'],
    });

    const fila = obterFila();
    assert.equal(fila[0]?.nome, 'Grave');
    assert.equal(fila[1]?.nome, 'Leve');
  });

  it('em empate, respeita ordem de chegada', async () => {
    const a = cadastrarPaciente({
      nome: 'Primeiro',
      idade: 30,
      cpf: '529.982.247-25',
      telefone: '11912345678',
      email: 'a@email.com',
      sintomas: ['dor leve'],
    });

    await new Promise((r) => setTimeout(r, 20));

    const b = cadastrarPaciente({
      nome: 'Segundo',
      idade: 30,
      cpf: '390.533.447-05',
      telefone: '11912345679',
      email: 'b@email.com',
      sintomas: ['dor leve'],
    });

    const ordenados = ordenarFila(listarPacientes());
    assert.equal(ordenados[0]?.id, a.id);
    assert.equal(ordenados[1]?.id, b.id);
  });

  it('chama o próximo e remove da fila de aguardando', () => {
    cadastrarPaciente({
      nome: 'Paciente',
      idade: 30,
      cpf: '529.982.247-25',
      telefone: '11912345678',
      email: 'p@email.com',
      sintomas: ['dor leve'],
    });

    assert.equal(tamanhoFila(), 1);
    const chamado = chamarProximo();
    assert.ok(chamado);
    assert.equal(chamado?.status, 'em_atendimento');
    assert.equal(tamanhoFila(), 0);
  });

  it('retorna null quando a fila está vazia', () => {
    assert.equal(chamarProximo(), null);
  });
});
