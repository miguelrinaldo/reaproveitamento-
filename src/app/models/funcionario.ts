// Dados do funcionário (pessoa + cargo + endereço) como a API devolve.
// Ajuste os nomes se o seu DTO usar outros (ex.: idpessoa em vez de idPessoa).
export interface Funcionario {
  idPessoa: number;

  // pessoa
  nome: string;
  cpf: string;
  sexo: string;
  dataNascimento: string;
  email: string;
  telefone: string;

  // funcionario
  cargo: string;
  dataAdmissao: string;

  // endereco
  cep: string;
  numero: string;
  complemento: string;
}

// O que o formulário envia (sem o id, que é gerado pelo banco).
export type FuncionarioForm = Omit<Funcionario, 'idPessoa'>;