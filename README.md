# Sistema de Triagem para UPA

Sistema de triagem e gerenciamento de atendimento para Unidade de Pronto Atendimento (UPA), desenvolvido em **TypeScript** e executado via **terminal (Node.js)**.

O projeto simula cadastro de pacientes, classificação de risco por prioridade simples (1 a 5), organização da fila, estatísticas e carregamento assíncrono de dados externos — atendendo aos requisitos da disciplina de pós-graduação.

## Requisitos

- [Node.js](https://nodejs.org/) LTS (v18+)
- npm (vem com o Node.js)

## Como instalar

```bash
git clone https://github.com/blecaltz/SistemadeTriagemparaUPA.git
cd SistemadeTriagemparaUPA
npm install
```

## Como executar

```bash
npm start
```

O menu interativo será exibido no terminal:

```text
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
```

### Build (opcional)

```bash
npm run build
```

Os arquivos compilados ficam em `dist/`.

## Como executar os testes

Os testes usam o **Node.js Test Runner** (`node:test`) via `tsx`:

```bash
npm test
```

## Exemplos de uso

### 1) Cadastrar um paciente manualmente

No menu, escolha `1` e informe, por exemplo:

| Campo    | Exemplo                          |
|----------|----------------------------------|
| Nome     | João Pereira                     |
| Idade    | 45                               |
| CPF      | 529.982.247-25                   |
| Telefone | (11) 91234-5678                  |
| E-mail   | joao@email.com                   |
| Sintomas | dor torácica, falta de ar intensa|

O sistema classificará automaticamente a prioridade (neste caso, **2 — Muito urgente**).

### 2) Carregar pacientes da API simulada

Escolha a opção `9`. O sistema lê `data/pacientes-externos.json` de forma assíncrona e importa os registros válidos.

### 3) Ver a fila e chamar o próximo

1. Opção `5` — lista a fila ordenada (prioridade + ordem de chegada)
2. Opção `6` — chama o próximo paciente (`status: em_atendimento`)
3. Opção `11` — finaliza o atendimento

### 4) Alterar e consultar histórico de prioridade

1. Opção `7` — altera a prioridade manualmente (registra `alteracao_manual`)
2. Opção `8` — lista o histórico com data, prioridade anterior → nova e motivo

Motivos possíveis: `cadastro_inicial`, `alteracao_manual`, `reclassificacao_sintomas`, `reclassificacao_idade`.

### 5) Estatísticas

Opção `9` exibe total de pacientes, média de idade, contagem por prioridade/status e se há emergência aguardando.

## Modelo de prioridade

| Nível | Rótulo           | Exemplos de sintomas                          |
|-------|------------------|-----------------------------------------------|
| 1     | Emergência       | parada, inconsciente, sangramento intenso     |
| 2     | Muito urgente    | dor torácica, falta de ar intensa, convulsão  |
| 3     | Urgente          | febre alta, vômito persistente, trauma        |
| 4     | Pouco urgente    | dor leve, febre baixa, tontura                |
| 5     | Não urgente      | resfriado, tosse leve, coriza                 |

**Regra extra:** pacientes com menos de 2 anos ou mais de 65 anos, com quadro urgente/crítico, têm a prioridade elevada em 1 nível (número menor = mais urgente).

**Fila:** menor número de prioridade primeiro; em empate, quem chegou antes.

## Estrutura do projeto

```text
SistemadeTriagemparaUPA/
├── data/
│   └── pacientes-externos.json
├── src/
│   ├── index.ts
│   ├── types/paciente.ts
│   ├── validacoes/validadores.ts
│   ├── pacientes/pacienteService.ts
│   ├── classificacao/classificar.ts
│   ├── fila/filaAtendimento.ts
│   ├── estatisticas/relatorios.ts
│   └── api/apiSimulada.ts
├── tests/
├── package.json
├── tsconfig.json
└── README.md
```

---

## Como cada requisito foi contemplado

### R01 — Cadastro e gerenciamento de pacientes

**Onde:** `src/pacientes/pacienteService.ts`, `src/types/paciente.ts`

**Como:** o sistema permite cadastrar pacientes com nome, idade, CPF, telefone, e-mail, sintomas, data de chegada e prioridade. Também é possível listar, buscar por id/nome/CPF, atualizar informações e **registrar o histórico de alterações de prioridade** (data, nível anterior, nível novo e motivo).

**Decisão técnica:** armazenamento em memória (array tipado) para manter o foco em tipagem e regras de negócio, sem banco de dados. Cada mudança de prioridade (manual ou por reclassificação) gera um registro em `historicoPrioridade`.

### R02 — Organização das funcionalidades do sistema

**Onde:** módulos em `src/` (pacientes, fila, estatísticas, validações, classificação, api)

**Como:** responsabilidades separadas em funções reutilizáveis. Uso de **named exports** na maioria dos módulos e **default export** em serviços/`index.ts`/validadores.

**Decisão técnica:** modularização por domínio facilita testes e leitura, alinhada ao Módulo 6 da disciplina.

### R03 — Classificação e gerenciamento da fila

**Onde:** `src/classificacao/classificar.ts`, `src/fila/filaAtendimento.ts`, `src/index.ts`

**Como:** regras com `if/else`, operador ternário implícito em fluxos e laços (`for`/`while`) no menu CLI e na ordenação da fila. A fila considera prioridade e horário de chegada.

**Decisão técnica:** prioridade numérica simples (1–5) com rótulos claros, em vez do protocolo Manchester completo — atende o enunciado com regras fáceis de testar.

### R04 — Consulta, busca e geração de estatísticas

**Onde:** `src/estatisticas/relatorios.ts`

**Como:** uso de `map`, `filter`, `find`, `some`, `reduce` e `join` para listar por prioridade, localizar pacientes, verificar emergência, calcular média de idade e montar relatório textual.

### R05 — Modelagem das entidades do sistema

**Onde:** `src/types/paciente.ts`

**Como:** `interface Paciente`, `type` aliases (`NivelPrioridade`, `StatusAtendimento`), union types, arrays de objetos, destructuring e spread no cadastro/atualização.

### R06 — Simulação de comunicação com uma API

**Onde:** `src/api/apiSimulada.ts`, `data/pacientes-externos.json`

**Como:** `carregarPacientesExternos()` retorna `Promise<PacienteExternoJson[]>`, simula latência de rede, lê e faz parse de JSON tipado. `importarPacientesDaApi()` integra os dados ao cadastro local.

### R07 — Validação automatizada das funcionalidades

**Onde:** pasta `tests/`

**Como:** testes com `node:test` e `node:assert/strict` cobrindo validadores, classificação, cadastro, fila, histórico de prioridade, fluxos integrados e operações assíncronas da API.

```bash
npm test
```

### RA01 — Validação de dados com Expressões Regulares

**Onde:** `src/validacoes/validadores.ts`

**Como:** Regex para CPF (formatado ou 11 dígitos + dígitos verificadores), telefone brasileiro e e-mail. Validações aplicadas no cadastro.

**Decisão técnica:** além do formato, o CPF passa por verificação matemática dos dígitos para evitar números inventados.

### RA02 — Utility Types do TypeScript

**Onde:** `src/types/paciente.ts`, uso em `pacienteService.ts`

**Como:**

| Utility Type | Uso |
|--------------|-----|
| `Omit` | `DadosCadastroPaciente` — remove campos gerados pelo sistema |
| `Partial` + `Pick` | `DadosAtualizacaoPaciente` — atualização parcial segura |
| `Readonly` | `PacienteSomenteLeitura` — exposição da fila sem mutação |
| `Record` | `ROTULOS_PRIORIDADE` e contagens por nível |

**Justificativa:** evita duplicar interfaces e documenta a intenção (cadastro ≠ atualização ≠ leitura).

### RA03 — Recurso avançado do ecossistema (`ts-pattern`)

**Onde:** `src/classificacao/classificar.ts`

**Como:** a função `categoriaParaPrioridade` usa **pattern matching** com a biblioteca [`ts-pattern`](https://github.com/gvergnaud/ts-pattern) e `.exhaustive()`, garantindo que todas as categorias sejam tratadas em tempo de compilação.

**Justificativa:** substitui um `switch` frágil por matching tipado, recurso moderno amplamente usado em TypeScript e pedida como aprofundamento no enunciado.

---

## Scripts disponíveis

| Comando        | Descrição                          |
|----------------|------------------------------------|
| `npm start`    | Executa o menu CLI                 |
| `npm test`     | Roda a suíte de testes             |
| `npm run build`| Compila TypeScript para `dist/`    |

## Autor

Projeto acadêmico — pós-graduação. Repositório: [blecaltz/SistemadeTriagemparaUPA](https://github.com/blecaltz/SistemadeTriagemparaUPA).
