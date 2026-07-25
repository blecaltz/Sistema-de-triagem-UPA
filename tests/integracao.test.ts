import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  cadastrarPaciente,
  limparPacientes,
  listarPacientes,
  atualizarPaciente,
  alterarPrioridade,
} from '../src/pacientes/pacienteService.js';
import {
  obterFila,
  chamarProximo,
  tamanhoFila,
  finalizarAtendimento,
} from '../src/fila/filaAtendimento.js';
import {
  listarPorPrioridade,
  localizarPorNome,
  existeEmergencia,
  mediaIdade,
  contagemPorPrioridade,
  contagemPorStatus,
  nomesPorPrioridade,
  gerarRelatorio,
} from '../src/estatisticas/relatorios.js';
import { classificarPrioridade } from '../src/classificacao/classificar.js';
import {
  validarCpf,
  validarTelefone,
  validarEmail,
  validarNome,
  validarIdade,
} from '../src/validacoes/validadores.js';

const pacientesExemplo = [
  {
    nome: 'Ana',
    idade: 34,
    cpf: '529.982.247-25',
    telefone: '(11) 91234-5678',
    email: 'ana@email.com',
    sintomas: ['dor leve'],
  },
  {
    nome: 'Bruno',
    idade: 67,
    cpf: '390.533.447-05',
    telefone: '21987654321',
    email: 'bruno@email.com',
    sintomas: ['febre alta'],
  },
  {
    nome: 'Carla',
    idade: 1,
    cpf: '111.444.777-35',
    telefone: '(21) 99876-5432',
    email: 'carla@email.com',
    sintomas: ['inconsciente'],
  },
];

describe('Cenários integrados e edge cases', () => {
  beforeEach(() => {
    limparPacientes();
  });

  it('fluxo completo: cadastrar → fila → chamar → finalizar', () => {
    const p = cadastrarPaciente(pacientesExemplo[0]!);
    assert.equal(tamanhoFila(), 1);
    assert.equal(obterFila()[0]?.id, p.id);

    const chamado = chamarProximo();
    assert.equal(chamado?.status, 'em_atendimento');
    assert.equal(tamanhoFila(), 0);

    const finalizado = finalizarAtendimento(p.id);
    assert.equal(finalizado.status, 'finalizado');
  });

  it('fila prioriza emergência sobre pouco urgente', () => {
    cadastrarPaciente(pacientesExemplo[0]!); // P4
    cadastrarPaciente(pacientesExemplo[2]!); // P1
    const fila = obterFila();
    assert.equal(fila[0]?.nome, 'Carla');
    assert.equal(fila[1]?.nome, 'Ana');
  });

  it('após chamar emergência, próximo é o idoso com febre', () => {
    cadastrarPaciente(pacientesExemplo[0]!);
    cadastrarPaciente(pacientesExemplo[1]!);
    cadastrarPaciente(pacientesExemplo[2]!);

    const primeiro = chamarProximo();
    assert.equal(primeiro?.nome, 'Carla');

    const segundo = chamarProximo();
    assert.equal(segundo?.nome, 'Bruno');
  });

  it('alterar prioridade muda a ordem da fila', () => {
    const ana = cadastrarPaciente(pacientesExemplo[0]!);
    cadastrarPaciente({
      nome: 'Diego',
      idade: 40,
      cpf: '153.509.460-56',
      telefone: '11912345678',
      email: 'diego@email.com',
      sintomas: ['resfriado'],
    });

    alterarPrioridade(ana.id, 1);
    assert.equal(obterFila()[0]?.id, ana.id);
  });

  it('estatísticas consolidadas com vários pacientes', () => {
    for (const dados of pacientesExemplo) {
      cadastrarPaciente(dados);
    }

    assert.equal(listarPacientes().length, 3);
    assert.ok(mediaIdade() > 0);
    assert.equal(existeEmergencia(), true);
    assert.ok(listarPorPrioridade(1).some((p) => p.nome === 'Carla'));
    assert.ok(localizarPorNome('bru')?.nome === 'Bruno');
    assert.match(nomesPorPrioridade(1), /Carla/);

    const porPrioridade = contagemPorPrioridade();
    assert.equal(porPrioridade[1], 1);

    const porStatus = contagemPorStatus();
    assert.equal(porStatus['aguardando'], 3);

    const relatorio = gerarRelatorio();
    assert.match(relatorio, /Total de pacientes: 3/);
    assert.match(relatorio, /Emergência/);
  });

  it('existeEmergencia fica false após chamar o paciente P1', () => {
    cadastrarPaciente(pacientesExemplo[2]!);
    assert.equal(existeEmergencia(), true);
    chamarProximo();
    assert.equal(existeEmergencia(), false);
  });

  it('rejeita nome curto, idade inválida e contato inválido', () => {
    assert.equal(validarNome('Al'), false);
    assert.equal(validarIdade(150), false);
    assert.equal(validarIdade(-1), false);
    assert.equal(validarTelefone('123'), false);
    assert.equal(validarEmail('sem-arroba'), false);
    assert.equal(validarCpf('123.456.789-00'), false);
  });

  it('aceita telefones em formatos brasileiros comuns', () => {
    assert.equal(validarTelefone('(11) 91234-5678'), true);
    assert.equal(validarTelefone('11912345678'), true);
    assert.equal(validarTelefone('(31) 3456-7890'), true);
    assert.equal(validarTelefone('11 9 1234-5678'), true);
  });

  it('classifica todos os níveis de sintoma conhecidos', () => {
    assert.equal(classificarPrioridade(['parada'], 40), 1);
    assert.equal(classificarPrioridade(['convulsão'], 40), 2);
    assert.equal(classificarPrioridade(['trauma'], 40), 3);
    assert.equal(classificarPrioridade(['tontura'], 40), 4);
    assert.equal(classificarPrioridade(['coriza'], 40), 5);
  });

  it('sintoma desconhecido cai em urgente (3)', () => {
    assert.equal(classificarPrioridade(['coceira misteriosa'], 30), 3);
  });

  it('atualizar só telefone não altera prioridade nem histórico extra', () => {
    const p = cadastrarPaciente(pacientesExemplo[0]!);
    const atualizado = atualizarPaciente(p.id, { telefone: '11988887777' });
    assert.equal(atualizado.prioridade, p.prioridade);
    assert.equal(atualizado.historicoPrioridade.length, 1);
  });

  it('finalizar atendimento via fila', () => {
    const p = cadastrarPaciente(pacientesExemplo[0]!);
    chamarProximo();
    const finalizado = finalizarAtendimento(p.id);
    assert.equal(finalizado.status, 'finalizado');
  });

  it('lista vazia gera relatório sem quebrar', () => {
    const relatorio = gerarRelatorio();
    assert.match(relatorio, /Total de pacientes: 0/);
    assert.equal(mediaIdade(), 0);
    assert.equal(existeEmergencia(), false);
    assert.equal(nomesPorPrioridade(1), '');
  });
});
