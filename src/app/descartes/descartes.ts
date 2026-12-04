import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Descarte, DescarteForm, MOTIVOS_DESCARTE } from '../models/descartes';
import { DescartesService } from '../service/descartes';
import { ListaAlimentosService } from '../service/lista-alimentos-service';

interface OpcaoAlimento {
  idItem: number;
  item: string;
  unidade: string;
}

const ALIMENTOS_EXEMPLO: OpcaoAlimento[] = [
  { idItem: 1, item: 'Banana prata', unidade: 'kg' },
  { idItem: 2, item: 'Pão francês do dia anterior', unidade: 'kg' },
  { idItem: 3, item: 'Iogurte natural', unidade: 'un' },
];

const EXEMPLOS: Descarte[] = [
  {
    idDescarte: 1,
    idItem: 1,
    item: 'Banana prata',
    quantidade: 3.5,
    unidade: 'kg',
    motivo: 'Estragado',
    dataDescarte: '2026-12-01',
    observacao: 'Caixa amassada no transporte',
  },
  {
    idDescarte: 2,
    idItem: 3,
    item: 'Iogurte natural',
    quantidade: 12,
    unidade: 'un',
    motivo: 'Vencido',
    dataDescarte: '2026-11-28',
    observacao: '',
  },
];

@Component({
  selector: 'app-descartes',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './descartes.html',
  styleUrl: './descartes.css',
})
export class Descartes implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(DescartesService);
  private alimentosService = inject(ListaAlimentosService);

  motivos = MOTIVOS_DESCARTE;

  descartes = signal<Descarte[]>([]);
  alimentos = signal<OpcaoAlimento[]>([]);
  termo = signal('');
  usandoExemplo = signal(false);
  mensagem = signal('');
  erro = signal(false);
  editandoId = signal<number | null>(null);

  total = computed(() => this.descartes().length);

  noMes = computed(() => {
    const mesAtual = this.hoje().slice(0, 7);
    return this.descartes().filter((d) => (d.dataDescarte ?? '').slice(0, 7) === mesAtual).length;
  });

  filtrados = computed(() => {
    const t = this.termo().trim().toLowerCase();
    if (!t) return this.descartes();
    return this.descartes().filter((d) =>
      [d.item, d.motivo, d.observacao].some((v) => (v ?? '').toLowerCase().includes(t)),
    );
  });

  form = this.fb.group({
    idItem: [0, [Validators.required, Validators.min(1)]],
    quantidade: [null as number | null, [Validators.required, Validators.min(0.01)]],
    motivo: ['', Validators.required],
    dataDescarte: [this.hoje(), Validators.required],
    observacao: ['', Validators.maxLength(200)],
  });

  ngOnInit(): void {
    this.carregarAlimentos();
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (lista) => {
        this.descartes.set(lista);
        this.usandoExemplo.set(false);
      },
      error: () => {
        this.descartes.set(EXEMPLOS);
        this.usandoExemplo.set(true);
      },
    });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  buscar(evento: Event): void {
    this.termo.set((evento.target as HTMLInputElement).value);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.avisar('Corrija os campos destacados.', true);
      return;
    }

    const v = this.form.getRawValue();
    const dados: DescarteForm = {
      idItem: v.idItem ?? 0,
      quantidade: v.quantidade ?? 0,
      motivo: v.motivo ?? '',
      dataDescarte: v.dataDescarte ?? '',
      observacao: v.observacao ?? '',
    };
    const id = this.editandoId();

    if (this.usandoExemplo()) {
      this.salvarLocal(dados, id);
      return;
    }

    const chamada = id === null ? this.service.cadastrar(dados) : this.service.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.avisar(id === null ? 'Descarte registrado.' : 'Descarte atualizado.');
        this.cancelar();
        this.carregar();
      },
      error: (e: HttpErrorResponse) => this.avisar(this.textoErro(e), true),
    });
  }

  editar(d: Descarte): void {
    this.editandoId.set(d.idDescarte);
    this.form.setValue({
      idItem: d.idItem,
      quantidade: d.quantidade,
      motivo: d.motivo ?? '',
      dataDescarte: (d.dataDescarte ?? '').slice(0, 10),
      observacao: d.observacao ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ idItem: 0, quantidade: null, motivo: '', dataDescarte: this.hoje(), observacao: '' });
  }

  excluir(d: Descarte): void {
    if (!confirm(`Excluir o descarte de ${d.item}?`)) return;

    if (this.usandoExemplo()) {
      this.descartes.update((l) => l.filter((x) => x.idDescarte !== d.idDescarte));
      this.avisar('Descarte excluído.');
      return;
    }

    this.service.excluir(d.idDescarte).subscribe({
      next: () => {
        this.avisar('Descarte excluído.');
        this.carregar();
      },
      error: (e: HttpErrorResponse) => this.avisar(this.textoErro(e), true),
    });
  }

  // Alimentos do select. Só entram os que a API devolve com idItem.
  private carregarAlimentos(): void {
    this.alimentosService.listar().subscribe({
      next: (lista) => {
        const opcoes = lista
          .filter((a) => a.idItem !== undefined)
          .map((a) => ({ idItem: a.idItem as number, item: a.item, unidade: a.unidade }));
        this.alimentos.set(opcoes.length ? opcoes : ALIMENTOS_EXEMPLO);
      },
      error: () => this.alimentos.set(ALIMENTOS_EXEMPLO),
    });
  }

  // Modo exemplo: a API está fora do ar, então altera só a lista na tela.
  private salvarLocal(dados: DescarteForm, id: number | null): void {
    const alimento = this.alimentos().find((a) => a.idItem === dados.idItem);
    const completo = {
      ...dados,
      item: alimento?.item ?? '',
      unidade: alimento?.unidade ?? '',
    };

    if (id === null) {
      const proximo = Math.max(0, ...this.descartes().map((x) => x.idDescarte)) + 1;
      this.descartes.update((l) => [...l, { idDescarte: proximo, ...completo }]);
      this.avisar('Descarte registrado (exemplo).');
    } else {
      this.descartes.update((l) => l.map((x) => (x.idDescarte === id ? { idDescarte: id, ...completo } : x)));
      this.avisar('Descarte atualizado (exemplo).');
    }
    this.cancelar();
  }

  // Data local no formato yyyy-MM-dd (toISOString usaria UTC e viraria o dia à noite).
  private hoje(): string {
    return new Date().toLocaleDateString('en-CA');
  }

  private avisar(texto: string, ehErro = false): void {
    this.mensagem.set(texto);
    this.erro.set(ehErro);
  }

  private textoErro(e: HttpErrorResponse): string {
    switch (e.status) {
      case 0:
        return 'Não foi possível conectar à API. Verifique se ela está em execução.';
      case 400:
        return typeof e.error === 'string' && e.error ? e.error : 'Dados inválidos. Revise o formulário.';
      case 404:
        return 'Descarte ou alimento não encontrado.';
      case 409:
        return 'Operação bloqueada: a quantidade descartada é maior que o estoque ou há registros vinculados.';
      default:
        return 'Erro inesperado ao falar com a API. Tente novamente.';
    }
  }
}