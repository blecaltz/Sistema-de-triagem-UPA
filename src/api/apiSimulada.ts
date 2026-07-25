/**
 * Camada que simula comunicação com API externa (R06).
 * Carrega JSON de forma assíncrona com Promise tipada.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PacienteExternoJson } from '../types/paciente.js';
import { cadastrarPaciente } from '../pacientes/pacienteService.js';
import type { Paciente } from '../types/paciente.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CAMINHO_PADRAO = path.resolve(
  __dirname,
  '../../data/pacientes-externos.json',
);

/**
 * Simula latência de rede e retorna dados tipados do JSON.
 */
export async function carregarPacientesExternos(
  caminhoArquivo: string = CAMINHO_PADRAO,
  latenciaMs: number = 300,
): Promise<PacienteExternoJson[]> {
  await delay(latenciaMs);

  const conteudo = await readFile(caminhoArquivo, 'utf-8');
  const dados = JSON.parse(conteudo) as PacienteExternoJson[];

  if (!Array.isArray(dados)) {
    throw new Error('Formato inválido: esperado um array de pacientes.');
  }

  return dados;
}

/**
 * Importa pacientes externos para o cadastro local.
 * Ignora CPFs já existentes para permitir reexecução.
 */
export async function importarPacientesDaApi(
  caminhoArquivo?: string,
): Promise<{ importados: Paciente[]; ignorados: string[] }> {
  const externos = await carregarPacientesExternos(caminhoArquivo);
  const importados: Paciente[] = [];
  const ignorados: string[] = [];

  for (const item of externos) {
    try {
      const paciente = cadastrarPaciente({
        nome: item.nome,
        idade: item.idade,
        cpf: item.cpf,
        telefone: item.telefone,
        email: item.email,
        sintomas: item.sintomas,
      });
      importados.push(paciente);
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      ignorados.push(`${item.nome}: ${mensagem}`);
    }
  }

  return { importados, ignorados };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default {
  carregarPacientesExternos,
  importarPacientesDaApi,
};
