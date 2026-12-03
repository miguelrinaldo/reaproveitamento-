import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { StatusProducao, Producao} from '../models/producao'
import { ProducaoService } from '../service/producao-service';
import { PRODUCAO_EXEMPLO } from '../models/producao-exemplo';

@Component({
  selector: 'app-producao',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './producao.html',
  styleUrl: './producao.css',
})
export class ProducaoPage implements OnInit {
  private service = inject(ProducaoService);
  private fb = inject(FormBuilder);

  producoes = signal<Producao[]>([]);
  busca = signal('');
  filtroStatus = signal<StatusProducao | null>(null);
  mensagem = signal('');
  erro = signal(false);
  usandoExemplo = signal(false);

  unidades = ['un', 'kg', 'pote', 'porção', 'litro'];

  filtros: { valor: StatusProducao | null; texto: string }[] = [
    { valor: null, texto: 'Todas' },
    { valor: 'planejada', texto: 'Planejadas' },
    { valor: 'andamento', texto: 'Em andamento' },
    { valor: 'concluida', texto: 'Concluídas' },
  ];

  // resumo do topo
  total = computed(() => this.producoes().length);
  planejadas = computed(() => this.contar('planejada'));
  emAndamento = computed(() => this.contar('andamento'));
  concluidas = computed(() => this.contar('concluida'));

  filtradas = computed(() => {
    const termo = this.busca().toLowerCase();
    const status = this.filtroStatus();

    return this.producoes().filter(
      (p: Producao) =>
        (status === null || p.status === status) &&
        (p.produto.toLowerCase().includes(termo) ||
          p.ingredientes.toLowerCase().includes(termo) ||
          p.responsavel.toLowerCase().includes(termo))
    );
  });

  form = this.fb.nonNullable.group({
    produto: ['', [Validators.required, Validators.minLength(3)]],
    ingredientes: ['', Validators.required],
    quantidade: [1, [Validators.required, Validators.min(1)]],
    unidade: ['un', Validators.required],
    dataProducao: ['', Validators.required],
    responsavel: ['', Validators.required],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (dados: Producao[]) => {
        this.producoes.set(dados);
        this.usandoExemplo.set(false);
      },
      error: () => {
        if (this.producoes().length === 0) {
          this.producoes.set(PRODUCAO_EXEMPLO);
        }
        this.usandoExemplo.set(true);
      },
    });
  }

  buscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  filtrarStatus(valor: StatusProducao | null): void {
    this.filtroStatus.set(valor);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.avisar('Preencha os campos obrigatórios corretamente.', true);
      return;
    }

    const nova: Producao = {
      ...this.form.getRawValue(),
      status: 'planejada',
    };

    if (this.usandoExemplo()) {
      const proximoId = Math.max(0, ...this.producoes().map((p: Producao) => p.idProducao ?? 0)) + 1;
      this.producoes.update((lista: Producao[]) => [{ ...nova, idProducao: proximoId }, ...lista]);
      this.aoSalvar();
      return;
    }

    this.service.cadastrar(nova).subscribe({
      next: () => {
        this.aoSalvar();
        this.carregar();
      },
      error: () => this.avisar('Erro ao cadastrar o lote.', true),
    });
  }

  avancar(p: Producao): void {
    const proximo = this.proximoStatus(p.status);
    if (!proximo || p.idProducao === undefined) return;

    if (this.usandoExemplo()) {
      this.producoes.update((lista: Producao[]) =>
        lista.map((x: Producao) => (x.idProducao === p.idProducao ? { ...x, status: proximo } : x))
      );
      return;
    }

    this.service.atualizarStatus(p.idProducao, proximo).subscribe({
      next: () => this.carregar(),
      error: () => this.avisar('Erro ao atualizar a situação.', true),
    });
  }

  proximoStatus(status: StatusProducao): StatusProducao | null {
    if (status === 'planejada') return 'andamento';
    if (status === 'andamento') return 'concluida';
    return null;
  }

  textoBotao(status: StatusProducao): string {
    if (status === 'planejada') return 'Iniciar';
    if (status === 'andamento') return 'Concluir';
    return '';
  }

  textoStatus(status: StatusProducao): string {
    if (status === 'planejada') return 'Planejada';
    if (status === 'andamento') return 'Em andamento';
    return 'Concluída';
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  private contar(status: StatusProducao): number {
    return this.producoes().filter((p: Producao) => p.status === status).length;
  }

  private aoSalvar(): void {
    this.avisar('Lote de produção cadastrado!', false);
    this.form.reset({ quantidade: 1, unidade: 'un' });
  }

  private avisar(texto: string, comErro: boolean): void {
    this.mensagem.set(texto);
    this.erro.set(comErro);
  }
}
