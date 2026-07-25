/**
 * Cadastro e gerenciamento de pacientes (R01, R02).
 */
import { randomUUID } from 'node:crypto';
import type {
  DadosAtualizacaoPaciente,
  DadosCadastroPaciente,
  HistoricoAlteracaoPrioridade,
  MotivoAlteracaoPrioridade,
  NivelPrioridade,
  Paciente,
} from '../types/paciente.js';
import { classificarPrioridade } from '../classificacao/classificar.js';
import { validarDadosCadastro } from '../validacoes/validadores.js';

let pacientes: Paciente[] = [];

function registrarHistorico(
  paciente: Paciente,
  prioridadeNova: NivelPrioridade,
  motivo: MotivoAlteracaoPrioridade,
  prioridadeAnterior: NivelPrioridade | null = paciente.prioridade,
): HistoricoAlteracaoPrioridade {
  return {
    data: new Date(),
    prioridadeAnterior,
    prioridadeNova,
    motivo,
  };
}

export function limparPacientes(): void {
  pacientes = [];
}

export function listarPacientes(): Paciente[] {
  return [...pacientes];
}

export function buscarPorId(id: string): Paciente | undefined {
  return pacientes.find((p) => p.id === id);
}

export function buscarPorNome(nome: string): Paciente[] {
  const termo = nome.trim().toLowerCase();
  return pacientes.filter((p) => p.nome.toLowerCase().includes(termo));
}

export function buscarPorCpf(cpf: string): Paciente | undefined {
  const normalizado = cpf.replace(/\D/g, '');
  return pacientes.find((p) => p.cpf.replace(/\D/g, '') === normalizado);
}

export function cadastrarPaciente(dados: DadosCadastroPaciente): Paciente {
  const validacao = validarDadosCadastro(dados);
  if (!validacao.valido) {
    throw new Error(validacao.erros.join(' '));
  }

  if (buscarPorCpf(dados.cpf)) {
    throw new Error('Já existe um paciente cadastrado com este CPF.');
  }

  const { nome, idade, cpf, telefone, email, sintomas } = dados;
  const prioridade = classificarPrioridade(sintomas, idade);

  const paciente: Paciente = {
    id: randomUUID(),
    nome: nome.trim(),
    idade,
    cpf: cpf.trim(),
    telefone: telefone.trim(),
    email: email.trim().toLowerCase(),
    sintomas: [...sintomas],
    dataChegada: new Date(),
    prioridade,
    status: 'aguardando',
    historicoPrioridade: [
      {
        data: new Date(),
        prioridadeAnterior: null,
        prioridadeNova: prioridade,
        motivo: 'cadastro_inicial',
      },
    ],
  };

  pacientes.push(paciente);
  return paciente;
}

export function atualizarPaciente(
  id: string,
  dados: DadosAtualizacaoPaciente,
): Paciente {
  const indice = pacientes.findIndex((p) => p.id === id);
  if (indice === -1) {
    throw new Error(`Paciente com id ${id} não encontrado.`);
  }

  const atual = pacientes[indice]!;
  const atualizado: Paciente = {
    ...atual,
    ...dados,
    sintomas: dados.sintomas ? [...dados.sintomas] : atual.sintomas,
    historicoPrioridade: [...atual.historicoPrioridade],
  };

  // Prioridade forçada manualmente
  if (dados.prioridade !== undefined && dados.prioridade !== atual.prioridade) {
    atualizado.historicoPrioridade.push(
      registrarHistorico(atual, dados.prioridade, 'alteracao_manual'),
    );
  }

  // Se sintomas ou idade mudarem e prioridade não foi forçada, reclassifica
  if ((dados.sintomas || dados.idade !== undefined) && dados.prioridade === undefined) {
    const novaPrioridade = classificarPrioridade(
      atualizado.sintomas,
      atualizado.idade,
    );

    if (novaPrioridade !== atual.prioridade) {
      const motivo: MotivoAlteracaoPrioridade = dados.sintomas
        ? 'reclassificacao_sintomas'
        : 'reclassificacao_idade';
      atualizado.historicoPrioridade.push(
        registrarHistorico(atual, novaPrioridade, motivo),
      );
      atualizado.prioridade = novaPrioridade;
    }
  }

  pacientes[indice] = atualizado;
  return atualizado;
}

export function alterarPrioridade(
  id: string,
  novaPrioridade: NivelPrioridade,
): Paciente {
  return atualizarPaciente(id, { prioridade: novaPrioridade });
}

export function obterHistoricoPrioridade(
  id: string,
): HistoricoAlteracaoPrioridade[] {
  const paciente = buscarPorId(id);
  if (!paciente) {
    throw new Error(`Paciente com id ${id} não encontrado.`);
  }
  return [...paciente.historicoPrioridade];
}

export function obterQuantidade(): number {
  return pacientes.length;
}

const pacienteService = {
  cadastrarPaciente,
  listarPacientes,
  buscarPorId,
  buscarPorNome,
  buscarPorCpf,
  atualizarPaciente,
  alterarPrioridade,
  obterHistoricoPrioridade,
  limparPacientes,
  obterQuantidade,
};

export default pacienteService;
