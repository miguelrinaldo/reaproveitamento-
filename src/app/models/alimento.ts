// Alimento como a API devolve (baseado no retorno de /api/ProdutoItem).
// Campos com "?" podem não vir; ajuste conforme o seu DTO.
export interface Alimento {
  idItem?: number;
  idCategoria: number;
  categoria?: string; // nome da categoria, se a API enviar
  item: string; // nome do alimento
  descricaoItem: string;
  preco: number;
  tipoItem?: string;
  ativoProdutoServico: string;
  codigoPreco?: number;
  precoVenda?: number;
  unidade: string;
  quantidadeEstoque?: number; // vem do endpoint de estoque, se for combinado
}