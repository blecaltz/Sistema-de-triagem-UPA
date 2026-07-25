/**
 * CLI do Sistema de Triagem UPA (ponto de entrada).
 * Export default do menu principal (R02 — default export).
 */
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import {
  cadastrarPaciente,
  listarPacientes,
  buscarPorId,
  buscarPorNome,
  atualizarPaciente,
  alterarPrioridade,
  obterHistoricoPrioridade,
} from './pacientes/pacienteService.js';
import { obterFila, chamarProximo, finalizarAtendimento, tamanhoFila } from './fila/filaAtendimento.js';
import { gerarRelatorio, listarPorPrioridade } from './estatisticas/relatorios.js';
import { importarPacientesDaApi } from './api/apiSimulada.js';
import { rotuloPrioridade, type NivelPrioridade } from './types/paciente.js';

const rl = readline.createInterface({ input, output });

function exibirMenu(): void {
  console.log(`
=== Sistema de Triagem UPA ===
1. Cadastrar paciente
2. Listar pacientes
3. Buscar paciente
4. Atualizar paciente
5. Ver fila de atendimento
6. Chamar próximo paciente
7. Alterar prioridade
8. Ver histórico de prioridade
9. Estatísticas
10. Carregar pacientes da API simulada
11. Finalizar atendimento
0. Sair
`);
}

async function perguntar(texto: string): Promise<string> {
  return (await rl.question(texto)).trim();
}

async function cadastrar(): Promise<void> {
  console.log('\n--- Cadastro de Paciente ---');
  const nome = await perguntar('Nome: ');
  const idade = Number(await perguntar('Idade: '));
  const cpf = await perguntar('CPF (000.000.000-00): ');
  const telefone = await perguntar('Telefone: ');
  const email = await perguntar('E-mail: ');
  const sintomasRaw = await perguntar('Sintomas (separados por vírgula): ');
  const sintomas = sintomasRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    const paciente = cadastrarPaciente({
      nome,
      idade,
      cpf,
      telefone,
      email,
      sintomas,
    });
    console.log(
      `\nPaciente cadastrado! ID: ${paciente.id}` +
        `\nPrioridade: ${paciente.prioridade} (${rotuloPrioridade(paciente.prioridade)})`,
    );
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

function listar(): void {
  const pacientes = listarPacientes();
  if (pacientes.length === 0) {
    console.log('\nNenhum paciente cadastrado.');
    return;
  }

  console.log('\n--- Pacientes ---');
  for (const p of pacientes) {
    console.log(
      `- [${p.id.slice(0, 8)}] ${p.nome}, ${p.idade} anos | P${p.prioridade} ${rotuloPrioridade(p.prioridade)} | ${p.status}`,
    );
    console.log(`  Sintomas: ${p.sintomas.join(', ')}`);
  }
}

async function buscar(): Promise<void> {
  const opcao = await perguntar('Buscar por (1) ID ou (2) Nome? ');
  if (opcao === '1') {
    const id = await perguntar('ID: ');
    const p = buscarPorId(id);
    console.log(p ? p : '\nPaciente não encontrado.');
  } else {
    const nome = await perguntar('Nome: ');
    const lista = buscarPorNome(nome);
    console.log(lista.length ? lista : '\nNenhum paciente encontrado.');
  }
}

async function atualizar(): Promise<void> {
  const id = await perguntar('ID do paciente: ');
  const campo = await perguntar('Campo (nome|telefone|email|sintomas): ');

  try {
    if (campo === 'sintomas') {
      const raw = await perguntar('Novos sintomas (vírgula): ');
      const sintomas = raw.split(',').map((s) => s.trim()).filter(Boolean);
      const p = atualizarPaciente(id, { sintomas });
      console.log('\nAtualizado:', p);
    } else if (campo === 'nome' || campo === 'telefone' || campo === 'email') {
      const valor = await perguntar(`Novo ${campo}: `);
      const p = atualizarPaciente(id, { [campo]: valor });
      console.log('\nAtualizado:', p);
    } else {
      console.log('Campo inválido.');
    }
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

function verFila(): void {
  const fila = obterFila();
  console.log(`\n--- Fila (${tamanhoFila()} aguardando) ---`);
  if (fila.length === 0) {
    console.log('Fila vazia.');
    return;
  }

  let posicao = 1;
  for (const p of fila) {
    console.log(
      `${posicao}. ${p.nome} — P${p.prioridade} (${rotuloPrioridade(p.prioridade)}) — chegada ${p.dataChegada.toLocaleTimeString('pt-BR')}`,
    );
    posicao++;
  }
}

function chamar(): void {
  const chamado = chamarProximo();
  if (!chamado) {
    console.log('\nNão há pacientes aguardando.');
    return;
  }
  console.log(
    `\nChamando: ${chamado.nome} | Prioridade ${chamado.prioridade} (${rotuloPrioridade(chamado.prioridade)})`,
  );
}

async function mudarPrioridade(): Promise<void> {
  const id = await perguntar('ID do paciente: ');
  const nivel = Number(await perguntar('Nova prioridade (1-5): ')) as NivelPrioridade;
  if (![1, 2, 3, 4, 5].includes(nivel)) {
    console.log('Prioridade inválida.');
    return;
  }

  try {
    const p = alterarPrioridade(id, nivel);
    console.log(`\nPrioridade alterada para ${p.prioridade} (${rotuloPrioridade(p.prioridade)}).`);
    console.log(`Histórico: ${p.historicoPrioridade.length} registro(s).`);
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

async function verHistorico(): Promise<void> {
  const id = await perguntar('ID do paciente: ');
  try {
    const historico = obterHistoricoPrioridade(id);
    console.log('\n--- Histórico de prioridade ---');
    if (historico.length === 0) {
      console.log('Nenhum registro.');
      return;
    }

    for (const item of historico) {
      const de =
        item.prioridadeAnterior === null
          ? '(inicial)'
          : `P${item.prioridadeAnterior} (${rotuloPrioridade(item.prioridadeAnterior)})`;
      const para = `P${item.prioridadeNova} (${rotuloPrioridade(item.prioridadeNova)})`;
      console.log(
        `- ${item.data.toLocaleString('pt-BR')} | ${de} → ${para} | motivo: ${item.motivo}`,
      );
    }
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

function estatisticas(): void {
  console.log('\n' + gerarRelatorio());
  console.log('\nNomes por prioridade 1:', listarPorPrioridade(1).map((p) => p.nome).join(', ') || '(nenhum)');
}

async function carregarApi(): Promise<void> {
  console.log('\nCarregando pacientes da API simulada...');
  try {
    const { importados, ignorados } = await importarPacientesDaApi();
    console.log(`Importados: ${importados.length}`);
    for (const p of importados) {
      console.log(`  - ${p.nome} (P${p.prioridade})`);
    }
    if (ignorados.length > 0) {
      console.log('Ignorados:');
      for (const msg of ignorados) {
        console.log(`  - ${msg}`);
      }
    }
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

async function finalizar(): Promise<void> {
  const id = await perguntar('ID do paciente em atendimento: ');
  try {
    const p = finalizarAtendimento(id);
    console.log(`\nAtendimento finalizado: ${p.nome}`);
  } catch (erro) {
    console.error(`\nErro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

async function main(): Promise<void> {
  let ativo = true;

  while (ativo) {
    exibirMenu();
    const opcao = await perguntar('Escolha uma opção: ');

    switch (opcao) {
      case '1':
        await cadastrar();
        break;
      case '2':
        listar();
        break;
      case '3':
        await buscar();
        break;
      case '4':
        await atualizar();
        break;
      case '5':
        verFila();
        break;
      case '6':
        chamar();
        break;
      case '7':
        await mudarPrioridade();
        break;
      case '8':
        await verHistorico();
        break;
      case '9':
        estatisticas();
        break;
      case '10':
        await carregarApi();
        break;
      case '11':
        await finalizar();
        break;
      case '0':
        ativo = false;
        console.log('\nEncerrando o sistema. Até logo!');
        break;
      default:
        console.log('\nOpção inválida.');
    }
  }

  rl.close();
}

export default main;

// Executa apenas quando chamado diretamente via CLI
main().catch((erro) => {
  console.error('Erro fatal:', erro);
  process.exit(1);
});
