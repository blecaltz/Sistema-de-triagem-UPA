/**
 * Validações com Expressões Regulares (RA01).
 */

/** CPF: 000.000.000-00 ou 11 dígitos */
const REGEX_CPF = /^(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})$/;

/** Telefone BR: (11) 91234-5678, 11912345678, etc. */
const REGEX_TELEFONE = /^(?:\(?\d{2}\)?\s?)?(?:9\s?)?\d{4}-?\d{4}$/;

/** E-mail básico */
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarCpf(cpf: string): boolean {
  if (!REGEX_CPF.test(cpf.trim())) {
    return false;
  }

  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) {
    return false;
  }

  // Rejeita sequências iguais (111.111.111-11)
  if (/^(\d)\1{10}$/.test(digitos)) {
    return false;
  }

  return validarDigitosCpf(digitos);
}

function validarDigitosCpf(digitos: string): boolean {
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(digitos[i]) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(digitos[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(digitos[i]) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  return resto === Number(digitos[10]);
}

export function validarTelefone(telefone: string): boolean {
  return REGEX_TELEFONE.test(telefone.trim());
}

export function validarEmail(email: string): boolean {
  return REGEX_EMAIL.test(email.trim());
}

export function validarNome(nome: string): boolean {
  return nome.trim().length >= 3;
}

export function validarIdade(idade: number): boolean {
  return Number.isInteger(idade) && idade >= 0 && idade <= 120;
}

export interface ResultadoValidacao {
  valido: boolean;
  erros: string[];
}

export function validarDadosCadastro(dados: {
  nome: string;
  idade: number;
  cpf: string;
  telefone: string;
  email: string;
  sintomas: string[];
}): ResultadoValidacao {
  const erros: string[] = [];

  if (!validarNome(dados.nome)) {
    erros.push('Nome deve ter pelo menos 3 caracteres.');
  }
  if (!validarIdade(dados.idade)) {
    erros.push('Idade deve ser um número inteiro entre 0 e 120.');
  }
  if (!validarCpf(dados.cpf)) {
    erros.push('CPF inválido. Use 000.000.000-00 ou 11 dígitos válidos.');
  }
  if (!validarTelefone(dados.telefone)) {
    erros.push('Telefone inválido. Ex.: (11) 91234-5678');
  }
  if (!validarEmail(dados.email)) {
    erros.push('E-mail inválido.');
  }
  if (!dados.sintomas || dados.sintomas.length === 0) {
    erros.push('Informe ao menos um sintoma.');
  }

  return {
    valido: erros.length === 0,
    erros,
  };
}

export default {
  validarCpf,
  validarTelefone,
  validarEmail,
  validarNome,
  validarIdade,
  validarDadosCadastro,
};
