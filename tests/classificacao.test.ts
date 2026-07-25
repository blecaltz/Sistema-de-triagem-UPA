import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classificarPrioridade,
  categorizarSintomas,
  categoriaParaPrioridade,
} from '../src/classificacao/classificar.js';

describe('Classificação de prioridade (R03, RA03)', () => {
  it('classifica sintomas críticos como prioridade 1', () => {
    assert.equal(classificarPrioridade(['inconsciente'], 40), 1);
    assert.equal(classificarPrioridade(['sangramento intenso'], 30), 1);
  });

  it('classifica dor torácica como prioridade 2', () => {
    assert.equal(classificarPrioridade(['dor torácica'], 50), 2);
  });

  it('classifica sintomas leves como 4 ou 5', () => {
    assert.equal(classificarPrioridade(['dor leve'], 25), 4);
    assert.equal(classificarPrioridade(['resfriado'], 25), 5);
  });

  it('eleva urgência para idosos com febre alta', () => {
    // base urgente = 3; idade > 65 sobe para 2
    assert.equal(classificarPrioridade(['febre alta'], 70), 2);
  });

  it('eleva urgência para crianças < 2 com febre alta', () => {
    assert.equal(classificarPrioridade(['febre alta'], 1), 2);
  });

  it('usa ts-pattern via categoriaParaPrioridade', () => {
    assert.equal(categoriaParaPrioridade('critico'), 1);
    assert.equal(categoriaParaPrioridade('nao_urgente'), 5);
  });

  it('categoriza sintomas corretamente', () => {
    assert.equal(categorizarSintomas(['parada cardiaca']), 'critico');
    assert.equal(categorizarSintomas(['coriza']), 'nao_urgente');
  });
});
