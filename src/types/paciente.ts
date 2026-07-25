/**
 * Tipos e estruturas do domínio de triagem (R05, RA02).
 */

/** Níveis de prioridade: 1 = maior urgência, 5 = menor urgência */
export type NivelPrioridade = 1 | 2 | 3 | 4 | 5;

export const ROTULOS_PRIORIDADE: Record<NivelPrioridade, string> = {
  1: 'Emergência',
  2: 'Muito urgente',
  3: 'Urgente',
  4: 'Pouco urgente',
  5: 'Não urgente',
};

export type StatusAtendimento = 'aguardando' | 'em_atendimento' | 'finalizado';

/** Motivo registrado em cada mudança de prioridade */
export type MotivoAlteracaoPrioridade =
  | 'cadastro_inicial'
  | 'alteracao_manual'
  | 'reclassificacao_sintomas'
  | 'reclassificacao_idade';

/** Registro imutável de uma alteração de prioridade */
export interface HistoricoAlteracaoPrioridade {
  data: Date;
  prioridadeAnterior: NivelPrioridade | null;
  prioridadeNova: NivelPrioridade;
  motivo: MotivoAlteracaoPrioridade;
}

export interface Paciente {
  id: string;
  nome: string;
  idade: number;
  cpf: string;
  telefone: string;
  email: string;
  sintomas: string[];
  dataChegada: Date;
  prioridade: NivelPrioridade;
  status: StatusAtendimento;
  historicoPrioridade: HistoricoAlteracaoPrioridade[];
}

/** Dados necessários para cadastrar um paciente (omite campos gerados pelo sistema) */
export type DadosCadastroPaciente = Omit<
  Paciente,
  'id' | 'dataChegada' | 'prioridade' | 'status' | 'historicoPrioridade'
>;

/** Campos permitidos na atualização parcial (Utility Type Partial + Pick) */
export type DadosAtualizacaoPaciente = Partial<
  Pick<Paciente, 'nome' | 'idade' | 'telefone' | 'email' | 'sintomas' | 'prioridade' | 'status'>
>;

/** Visão somente leitura usada ao expor a fila (Utility Type Readonly) */
export type PacienteSomenteLeitura = Readonly<Paciente>;

/** Payload da API simulada (JSON) */
export interface PacienteExternoJson {
  nome: string;
  idade: number;
  cpf: string;
  telefone: string;
  email: string;
  sintomas: string[];
}

export function rotuloPrioridade(nivel: NivelPrioridade): string {
  return ROTULOS_PRIORIDADE[nivel];
}
