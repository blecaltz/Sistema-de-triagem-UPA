import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  cadastrarPaciente,
  limparPacientes,
  alterarPrioridade,
  atualizarPaciente,
  obterHistoricoPrioridade,
  buscarPorId,
} from '../src/pacientes/pacienteService.js';

const base = {
  nome: 'Maria Silva',
  idade: 30,
  cpf: '529.982.247-25',
  telefone: '(11) 91234-5678',
  email: 'maria@email.com',
  sintomas: ['dor leve'],
};

describe('Histórico de prioridade', () => {
  beforeEach(() => {
    limparPacientes();
  });

  it('registra cadastro_inicial ao cadastrar', () => {
    const p = cadastrarPaciente(base);
    assert.equal(p.historicoPrioridade.length, 1);
    assert.equal(p.historicoPrioridade[0]?.motivo, 'cadastro_inicial');
    assert.equal(p.historicoPrioridade[0]?.prioridadeAnterior, null);
    assert.equal(p.historicoPrioridade[0]?.prioridadeNova, 4);
  });

  it('registra alteracao_manual ao mudar prioridade', () => {
    const p = cadastrarPaciente(base);
    const atualizado = alterarPrioridade(p.id, 1);
    assert.equal(atualizado.historicoPrioridade.length, 2);
    const ultimo = atualizado.historicoPrioridade[1];
    assert.equal(ultimo?.motivo, 'alteracao_manual');
    assert.equal(ultimo?.prioridadeAnterior, 4);
    assert.equal(ultimo?.prioridadeNova, 1);
  });

  it('não duplica histórico se prioridade manual for a mesma', () => {
    const p = cadastrarPaciente(base);
    const atualizado = alterarPrioridade(p.id, 4);
    assert.equal(atualizado.historicoPrioridade.length, 1);
  });

  it('registra reclassificacao_sintomas ao atualizar sintomas', () => {
    const p = cadastrarPaciente(base);
    const atualizado = atualizarPaciente(p.id, {
      sintomas: ['inconsciente'],
    });
    assert.equal(atualizado.prioridade, 1);
    const ultimo = atualizado.historicoPrioridade.at(-1);
    assert.equal(ultimo?.motivo, 'reclassificacao_sintomas');
    assert.equal(ultimo?.prioridadeAnterior, 4);
    assert.equal(ultimo?.prioridadeNova, 1);
  });

  it('registra reclassificacao_idade ao atualizar idade em grupo de risco', () => {
    const p = cadastrarPaciente({
      ...base,
      sintomas: ['febre alta'],
      idade: 40,
    });
    assert.equal(p.prioridade, 3);

    const atualizado = atualizarPaciente(p.id, { idade: 70 });
    assert.equal(atualizado.prioridade, 2);
    const ultimo = atualizado.historicoPrioridade.at(-1);
    assert.equal(ultimo?.motivo, 'reclassificacao_idade');
  });

  it('obterHistoricoPrioridade retorna cópia dos registros', () => {
    const p = cadastrarPaciente(base);
    alterarPrioridade(p.id, 2);
    const historico = obterHistoricoPrioridade(p.id);
    assert.equal(historico.length, 2);
    historico.pop();
    assert.equal(buscarPorId(p.id)?.historicoPrioridade.length, 2);
  });

  it('obterHistoricoPrioridade lança erro para id inexistente', () => {
    assert.throws(() => obterHistoricoPrioridade('id-inexistente'), /não encontrado/);
  });

  it('acumula várias alterações em sequência', () => {
    const p = cadastrarPaciente(base);
    alterarPrioridade(p.id, 3);
    alterarPrioridade(p.id, 1);
    atualizarPaciente(p.id, { sintomas: ['resfriado'] });
    const historico = obterHistoricoPrioridade(p.id);
    assert.ok(historico.length >= 3);
    assert.equal(historico[0]?.motivo, 'cadastro_inicial');
  });
});
