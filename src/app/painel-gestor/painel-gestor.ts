import { Component, computed, signal } from '@angular/core';
import { DecimalPipe, CurrencyPipe } from '@angular/common';
import { ResumoPainel } from '../models/painel-gestor';

@Component({
  selector: 'app-painel-gestor',
  imports: [DecimalPipe, CurrencyPipe],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css'
})
export class PainelGestor {
  resumo = signal<ResumoPainel>({
    kgRecuperados: 3420,
    valorEvitado: 21800,
    co2Evitado: 5100,
    pessoasAtendidas: 1480,
    porMes: [
      { mes: 'Jun', kg: 1850 }, { mes: 'Jul', kg: 2100 }, { mes: 'Ago', kg: 2380 },
      { mes: 'Set', kg: 2640 }, { mes: 'Out', kg: 3050 }, { mes: 'Nov', kg: 3420 }
    ],
    doadores: [
      { nome: 'Supermercado Central', kg: 1180 },
      { nome: 'Restaurante Sabor', kg: 760 }
    ],
    perdas: [
      { nome: 'Avaria', kg: 120 },
      { nome: 'Vencimento', kg: 85 }
    ],
    vencendo: [
      { alimento: 'Frango', quantidadeKg: 60, validade: '26/11', situacao: 'critico' },
      { alimento: 'Alface', quantidadeKg: 35, validade: '27/11', situacao: 'atencao' }
    ]
  });

  // calcula a altura das barras com base no maior mês
  maiorMes = computed(() => Math.max(...this.resumo().porMes.map(m => m.kg)));

  altura(kg: number): number {
    return Math.round((kg / this.maiorMes()) * 130);
  }
}