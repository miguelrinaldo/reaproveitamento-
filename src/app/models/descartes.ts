// Descarte como a API devolve.
// Ajuste os nomes se o seu DTO usar outros (ex.: iddescarte em vez de idDescarte).
export interface Descarte {
  idDescarte: number;
  idItem: number;
  item: string; // nome do alimento descartado
  quantidade: number;
  unidade: string;
  motivo: string;
  dataDescarte: string;
  observacao: string;
}

// O que o formulário envia (nome e unidade do alimento vêm do cadastro do item).
export type DescarteForm = Pick<
  Descarte,
  'idItem' | 'quantidade' | 'motivo' | 'dataDescarte' | 'observacao'
>;

export const MOTIVOS_DESCARTE = ['Vencido', 'Estragado', 'Avariado', 'Outro'] as const;