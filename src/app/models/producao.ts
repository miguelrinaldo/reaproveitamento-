export type StatusProducao = 'planejada' | 'andamento' | 'concluida';

export interface Producao {
  idProducao?: number;
  produto: string;
  ingredientes: string;
  quantidade: number;
  unidade: string;
  dataProducao: string;
  responsavel: string;
  status: StatusProducao;
}

import { Producao } from './producao.model';

