/**
 * Classificação de risco com regras de negócio + ts-pattern (R03, RA03).
 */
import { match } from 'ts-pattern';
import type { NivelPrioridade } from '../types/paciente.js';

export type CategoriaSintoma =
  | 'critico'
  | 'muito_urgente'
  | 'urgente'
  | 'pouco_urgente'
  | 'nao_urgente';

const SINTOMAS_CRITICOS = [
  'parada',
  'parada cardiaca',
  'parada cardíaca',
  'inconsciente',
  'sangramento intenso',
  'hemorragia',
];

const SINTOMAS_MUITO_URGENTES = [
  'dor toracica',
  'dor torácica',
  'falta de ar intensa',
  'dispneia intensa',
  'convulsao',
  'convulsão',
];

const SINTOMAS_URGENTES = [
  'febre alta',
  'vomito persistente',
  'vômito persistente',
  'dor abdominal forte',
  'trauma',
];

const SINTOMAS_POUCO_URGENTES = [
  'dor leve',
  'febre baixa',
  'nausea',
  'náusea',
  'tontura',
];

const SINTOMAS_NAO_URGENTES = [
  'resfriado',
  'tosse leve',
  'coriza',
  'dor de garganta leve',
];

function normalizar(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function sintomaContem(sintomas: string[], lista: string[]): boolean {
  const normalizados = sintomas.map(normalizar);
  return lista.some((item) => {
    const alvo = normalizar(item);
    return normalizados.some((s) => s.includes(alvo) || alvo.includes(s));
  });
}

/**
 * Identifica a categoria predominante dos sintomas (estruturas de decisão).
 */
export function categorizarSintomas(sintomas: string[]): CategoriaSintoma {
  if (!sintomas || sintomas.length === 0) {
    return 'nao_urgente';
  }

  if (sintomaContem(sintomas, SINTOMAS_CRITICOS)) {
    return 'critico';
  }
  if (sintomaContem(sintomas, SINTOMAS_MUITO_URGENTES)) {
    return 'muito_urgente';
  }
  if (sintomaContem(sintomas, SINTOMAS_URGENTES)) {
    return 'urgente';
  }
  if (sintomaContem(sintomas, SINTOMAS_POUCO_URGENTES)) {
    return 'pouco_urgente';
  }
  if (sintomaContem(sintomas, SINTOMAS_NAO_URGENTES)) {
    return 'nao_urgente';
  }

  // Sintoma não mapeado: assume urgência intermediária
  return 'urgente';
}

/**
 * Ajusta prioridade por idade (grupos de risco).
 * Retorna um nível mais urgente (número menor), sem passar de 1.
 */
export function ajustarPorIdade(
  prioridade: NivelPrioridade,
  idade: number,
  categoria: CategoriaSintoma,
): NivelPrioridade {
  const grupoRisco = idade < 2 || idade > 65;
  const temFebreAlta =
    categoria === 'urgente' ||
    categoria === 'muito_urgente' ||
    categoria === 'critico';

  if (grupoRisco && temFebreAlta && prioridade > 1) {
    return (prioridade - 1) as NivelPrioridade;
  }

  return prioridade;
}

/**
 * Converte categoria em nível usando pattern matching (ts-pattern).
 */
export function categoriaParaPrioridade(categoria: CategoriaSintoma): NivelPrioridade {
  return match(categoria)
    .with('critico', () => 1 as const)
    .with('muito_urgente', () => 2 as const)
    .with('urgente', () => 3 as const)
    .with('pouco_urgente', () => 4 as const)
    .with('nao_urgente', () => 5 as const)
    .exhaustive();
}

/**
 * Classifica o paciente com base em sintomas e idade.
 */
export function classificarPrioridade(
  sintomas: string[],
  idade: number,
): NivelPrioridade {
  const categoria = categorizarSintomas(sintomas);
  const base = categoriaParaPrioridade(categoria);
  return ajustarPorIdade(base, idade, categoria);
}

export default classificarPrioridade;
