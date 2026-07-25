/**
 * Gerenciamento da fila de atendimento por prioridade (R03).
 */
import type { Paciente, PacienteSomenteLeitura } from '../types/paciente.js';
import { listarPacientes, atualizarPaciente } from '../pacientes/pacienteService.js';

/**
 * Ordena aguardando: menor prioridade numérica primeiro;
 * em empate, quem chegou antes.
 */
export function ordenarFila(pacientes: Paciente[]): Paciente[] {
  return [...pacientes]
    .filter((p) => p.status === 'aguardando')
    .sort((a, b) => {
      if (a.prioridade !== b.prioridade) {
        return a.prioridade - b.prioridade;
      }
      return a.dataChegada.getTime() - b.dataChegada.getTime();
    });
}

export function obterFila(): PacienteSomenteLeitura[] {
  return ordenarFila(listarPacientes());
}

export function proximoDaFila(): Paciente | undefined {
  const fila = ordenarFila(listarPacientes());
  return fila[0];
}

/**
 * Chama o próximo paciente: marca como em_atendimento.
 */
export function chamarProximo(): Paciente | null {
  const proximo = proximoDaFila();
  if (!proximo) {
    return null;
  }

  return atualizarPaciente(proximo.id, { status: 'em_atendimento' });
}

export function finalizarAtendimento(id: string): Paciente {
  return atualizarPaciente(id, { status: 'finalizado' });
}

export function tamanhoFila(): number {
  return ordenarFila(listarPacientes()).length;
}

export default {
  obterFila,
  proximoDaFila,
  chamarProximo,
  finalizarAtendimento,
  tamanhoFila,
  ordenarFila,
};
