export interface ItemRanking {
  nome: string;
  kg: number;
}

export interface MesTotal {
  mes: string;
  kg: number;
}

export interface LoteVencimento {
  alimento: string;
  quantidadeKg: number;
  validade: string;
  situacao: 'critico' | 'atencao' | 'ok';
}

export interface ResumoPainel {
  kgRecuperados: number;
  valorEvitado: number;
  co2Evitado: number;
  pessoasAtendidas: number;
  porMes: MesTotal[];
  doadores: ItemRanking[];
  perdas: ItemRanking[];
  vencendo: LoteVencimento[];
}