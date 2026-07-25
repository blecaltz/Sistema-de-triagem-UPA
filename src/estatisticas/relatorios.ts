/**
 * Consultas e estatísticas com métodos de array (R04).
 */
import type { NivelPrioridade, Paciente } from '../types/paciente.js';
import { rotuloPrioridade } from '../types/paciente.js';
import { listarPacientes } from '../pacientes/pacienteService.js';

export function listarPorPrioridade(nivel: NivelPrioridade): Paciente[] {
  return listarPacientes().filter((p) => p.prioridade === nivel);
}

export function localizarPorNome(nome: string): Paciente | undefined {
  const termo = nome.trim().toLowerCase();
  return listarPacientes().find((p) => p.nome.toLowerCase().includes(termo));
}

export function existeEmergencia(): boolean {
  return listarPacientes().some(
    (p) => p.prioridade === 1 && p.status === 'aguardando',
  );
}

export function mediaIdade(): number {
  const pacientes = listarPacientes();
  if (pacientes.length === 0) {
    return 0;
  }

  const soma = pacientes.reduce((acc, p) => acc + p.idade, 0);
  return Number((soma / pacientes.length).toFixed(1));
}

export function contagemPorPrioridade(): Record<NivelPrioridade, number> {
  const base: Record<NivelPrioridade, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  return listarPacientes().reduce((acc, p) => {
    acc[p.prioridade] += 1;
    return acc;
  }, base);
}

export function contagemPorStatus(): Record<string, number> {
  return listarPacientes().reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});
}

export function nomesPorPrioridade(nivel: NivelPrioridade): string {
  return listarPorPrioridade(nivel)
    .map((p) => p.nome)
    .join(', ');
}

export function gerarRelatorio(): string {
  const pacientes = listarPacientes();
  const porPrioridade = contagemPorPrioridade();
  const porStatus = contagemPorStatus();

  const linhasPrioridade = (Object.keys(porPrioridade) as unknown as NivelPrioridade[])
    .map((nivel) => {
      const n = Number(nivel) as NivelPrioridade;
      return `  ${n} (${rotuloPrioridade(n)}): ${porPrioridade[n]}`;
    })
    .join('\n');

  const linhasStatus = Object.entries(porStatus)
    .map(([status, qtd]) => `  ${status}: ${qtd}`)
    .join('\n');

  const emergencia = existeEmergencia()
    ? 'SIM — há paciente(s) em emergência aguardando'
    : 'Não há emergências aguardando';

  return [
    '=== Relatório de Triagem UPA ===',
    `Total de pacientes: ${pacientes.length}`,
    `Média de idade: ${mediaIdade()} anos`,
    `Emergência na fila: ${emergencia}`,
    '',
    'Por prioridade:',
    linhasPrioridade || '  (sem dados)',
    '',
    'Por status:',
    linhasStatus || '  (sem dados)',
  ].join('\n');
}

export default {
  listarPorPrioridade,
  localizarPorNome,
  existeEmergencia,
  mediaIdade,
  contagemPorPrioridade,
  contagemPorStatus,
  nomesPorPrioridade,
  gerarRelatorio,
};
