import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  carregarPacientesExternos,
  importarPacientesDaApi,
} from '../src/api/apiSimulada.js';
import { limparPacientes, listarPacientes } from '../src/pacientes/pacienteService.js';
import {
  gerarRelatorio,
  mediaIdade,
  existeEmergencia,
  contagemPorPrioridade,
} from '../src/estatisticas/relatorios.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const caminhoJson = path.resolve(__dirname, '../data/pacientes-externos.json');

describe('API simulada e estatísticas (R04, R06)', () => {
  beforeEach(() => {
    limparPacientes();
  });

  it('carrega JSON de forma assíncrona', async () => {
    const dados = await carregarPacientesExternos(caminhoJson, 10);
    assert.ok(Array.isArray(dados));
    assert.ok(dados.length >= 3);
    assert.ok(dados[0]?.nome);
  });

  it('importa pacientes da API para o cadastro', async () => {
    const { importados, ignorados } = await importarPacientesDaApi(caminhoJson);
    assert.equal(ignorados.length, 0);
    assert.equal(importados.length, listarPacientes().length);
    assert.ok(importados.length > 0);
  });

  it('gera relatório consolidado', async () => {
    await importarPacientesDaApi(caminhoJson);
    const relatorio = gerarRelatorio();
    assert.match(relatorio, /Total de pacientes/);
    assert.match(relatorio, /Por prioridade/);
    assert.ok(mediaIdade() > 0);
    assert.ok(typeof existeEmergencia() === 'boolean');
    const contagem = contagemPorPrioridade();
    assert.equal(typeof contagem[1], 'number');
  });
});
