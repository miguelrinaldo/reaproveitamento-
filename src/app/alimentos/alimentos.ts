import { Component, OnInit, computed, inject, signal } from '@angular/core';

import { Alimento } from '../models/alimento';
import { ListaAlimentosService } from '../service/lista-alimentos-service';

const EXEMPLOS: Alimento[] = [
  {
    idItem: 1,
    idCategoria: 1,
    categoria: 'Hortifruti',
    item: 'Banana prata',
    descricaoItem: 'Maduras, ideais para vitaminas e bolos',
    preco: 4.5,
    ativoProdutoServico: 'S',
    unidade: 'kg',
    quantidadeEstoque: 38,
  },
  {
    idItem: 2,
    idCategoria: 2,
    categoria: 'Padaria',
    item: 'Pão francês do dia anterior',
    descricaoItem: 'Para farofa, torrada e rabanada',
    preco: 8,
    ativoProdutoServico: 'S',
    unidade: 'kg',
    quantidadeEstoque: 12,
  },
  {
    idItem: 3,
    idCategoria: 3,
    categoria: 'Laticínios',
    item: 'Iogurte natural',
    descricaoItem: 'Próximo da validade',
    preco: 3.2,
    ativoProdutoServico: 'N',
    unidade: 'un',
    quantidadeEstoque: 0,
  },
];

@Component({
  selector: 'app-alimentos',
  imports: [],
  templateUrl: './alimentos.html',
  styleUrl: './alimentos.css',
})
export class ListaAlimentos implements OnInit {
  private service = inject(ListaAlimentosService);

  alimentos = signal<Alimento[]>([]);
  termo = signal('');
  categoriaSelecionada = signal('');
  carregando = signal(true);
  usandoExemplo = signal(false);

  total = computed(() => this.alimentos().length);
  ativos = computed(() => this.alimentos().filter((a) => this.ehAtivo(a)).length);

  categorias = computed(() =>
    [...new Set(this.alimentos().map((a) => this.nomeCategoria(a)))].sort((a, b) => a.localeCompare(b)),
  );

  filtrados = computed(() => {
    const t = this.termo().trim().toLowerCase();
    const cat = this.categoriaSelecionada();

    return this.alimentos().filter((a) => {
      const bateCategoria = !cat || this.nomeCategoria(a) === cat;
      const bateTexto =
        !t || [a.item, a.descricaoItem].some((v) => (v ?? '').toLowerCase().includes(t));
      return bateCategoria && bateTexto;
    });
  });

  ngOnInit(): void {
    this.service.listar().subscribe({
      next: (lista) => {
        this.alimentos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.alimentos.set(EXEMPLOS);
        this.usandoExemplo.set(true);
        this.carregando.set(false);
      },
    });
  }

  buscar(evento: Event): void {
    this.termo.set((evento.target as HTMLInputElement).value);
  }

  filtrarCategoria(evento: Event): void {
    this.categoriaSelecionada.set((evento.target as HTMLSelectElement).value);
  }

  nomeCategoria(a: Alimento): string {
    return a.categoria ?? `Categoria ${a.idCategoria}`;
  }

  ehAtivo(a: Alimento): boolean {
    return ['s', 'sim', '1', 'true', 'ativo'].includes(String(a.ativoProdutoServico ?? '').toLowerCase());
  }

  formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor ?? 0);
  }
}