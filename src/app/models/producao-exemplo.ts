import { Producao } from '../models/producao';

export const PRODUCAO_EXEMPLO: Producao[] = [
  { idProducao: 1, produto: 'Molho de tomate caseiro', ingredientes: 'Tomate maduro (12 kg)',                 quantidade: 40, unidade: 'un',   dataProducao: '2026-12-01', responsavel: 'Maria Souza',  status: 'concluida' },
  { idProducao: 2, produto: 'Bolo de banana',          ingredientes: 'Banana prata (8 kg)',                   quantidade: 25, unidade: 'un',   dataProducao: '2026-12-02', responsavel: 'João Lima',    status: 'andamento' },
  { idProducao: 3, produto: 'Sopa de legumes',         ingredientes: 'Cenoura, tomate e batata (15 kg)',      quantidade: 60, unidade: 'porção', dataProducao: '2026-12-03', responsavel: 'Ana Costa',    status: 'planejada' },
  { idProducao: 4, produto: 'Pudim de pão',            ingredientes: 'Pão francês e pão de forma (6 kg)',     quantidade: 30, unidade: 'un',   dataProducao: '2026-11-28', responsavel: 'Carlos Dias',  status: 'concluida' },
  { idProducao: 5, produto: 'Geleia de banana',        ingredientes: 'Banana prata (10 kg)',                  quantidade: 50, unidade: 'pote', dataProducao: '2026-11-25', responsavel: 'Maria Souza',  status: 'concluida' },
];