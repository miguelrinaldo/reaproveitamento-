import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../models/categoriasmodels';
import { CATEGORIAS_EXEMPLO } from '../models/categoria-exemplo';
import { CategoriaService } from '../service/categoria-service';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class CategoriaPage implements OnInit {
  private service = inject(CategoriaService);
  private fb = inject(FormBuilder);

  categorias = signal<Categoria[]>([]);
  busca = signal('');
  mensagem = signal('');
  erro = signal(false);
  editandoId = signal<number | null>(null);
  usandoExemplo = signal(false);

  total = computed(() => this.categorias().length);

  filtradas = computed(() => {
    const termo = this.busca().toLowerCase();
    return this.categorias().filter((c: Categoria) =>
      c.categoria.toLowerCase().includes(termo)
    );
  });

  form = this.fb.nonNullable.group({
    categoria: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (dados: Categoria[]) => {
        this.categorias.set(dados);
        this.usandoExemplo.set(false);
      },
      error: () => {
        if (this.categorias().length === 0) {
          this.categorias.set(CATEGORIAS_EXEMPLO);
        }
        this.usandoExemplo.set(true);
      },
    });
  }

  buscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  editar(c: Categoria): void {
    this.editandoId.set(c.idCategoria ?? null);
    this.form.patchValue({ categoria: c.categoria });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset();
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.avisar('Informe um nome de categoria válido (3 a 50 letras).', true);
      return;
    }

    const nome = this.form.getRawValue().categoria.trim();
    const id = this.editandoId();

    if (this.jaExiste(nome, id)) {
      this.avisar('Já existe uma categoria com esse nome.', true);
      return;
    }

    const dados: Categoria = { categoria: nome };

    // API fora do ar: altera só a lista da tela
    if (this.usandoExemplo()) {
      this.salvarLocal(dados, id);
      return;
    }

    if (id) {
      this.service.atualizar(id, { ...dados, idCategoria: id }).subscribe({
        next: () => this.aoSalvar('Categoria atualizada!'),
        error: () => this.avisar('Erro ao atualizar categoria.', true),
      });
    } else {
      this.service.cadastrar(dados).subscribe({
        next: () => this.aoSalvar('Categoria cadastrada!'),
        error: () => this.avisar('Erro ao cadastrar categoria.', true),
      });
    }
  }

  excluir(c: Categoria): void {
    if (c.idCategoria === undefined || !confirm(`Excluir a categoria "${c.categoria}"?`)) return;

    if (this.usandoExemplo()) {
      this.categorias.update((lista: Categoria[]) =>
        lista.filter((x: Categoria) => x.idCategoria !== c.idCategoria)
      );
      this.avisar('Categoria excluída.', false);
      return;
    }

    this.service.excluir(c.idCategoria).subscribe({
      next: () => {
        this.avisar('Categoria excluída.', false);
        this.carregar();
      },
      error: () =>
        this.avisar('Não foi possível excluir: existem produtos nessa categoria.', true),
    });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  private jaExiste(nome: string, idAtual: number | null): boolean {
    return this.categorias().some(
      (c: Categoria) =>
        c.categoria.toLowerCase() === nome.toLowerCase() && c.idCategoria !== idAtual
    );
  }

  private salvarLocal(dados: Categoria, id: number | null): void {
    if (id) {
      this.categorias.update((lista: Categoria[]) =>
        lista.map((c: Categoria) => (c.idCategoria === id ? { ...c, ...dados } : c))
      );
      this.aoSalvar('Categoria atualizada!');
    } else {
      const proximoId = Math.max(0, ...this.categorias().map((c: Categoria) => c.idCategoria ?? 0)) + 1;
      this.categorias.update((lista: Categoria[]) => [...lista, { ...dados, idCategoria: proximoId }]);
      this.aoSalvar('Categoria cadastrada!');
    }
  }

  private aoSalvar(texto: string): void {
    this.avisar(texto, false);
    this.cancelar();
    if (!this.usandoExemplo()) this.carregar();
  }

  private avisar(texto: string, comErro: boolean): void {
    this.mensagem.set(texto);
    this.erro.set(comErro);
  }
}
