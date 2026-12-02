import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Funcionario } from '../models/painel-funcionario'; 
import {FuncionarioService} from '../service/funcionarioService';

@Component({
  selector: 'app-painel-funcionario',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './painel-funcionario.html',
  styleUrl: './painel-funcionario.css',
})
export class PainelFuncionario implements OnInit {
  private service = inject(FuncionarioService);
  private fb = inject(FormBuilder);

  funcionarios = signal<Funcionario[]>([]);
  busca = signal('');
  mensagem = signal('');
  erro = signal(false);
  editandoId = signal<number | null>(null);

  // resumo do topo
  total = computed(() => this.funcionarios().length);
  totalCargos = computed(
    () => new Set(this.funcionarios().map((f: Funcionario) => f.cargo)).size
  );

  filtrados = computed(() => {
    const termo = this.busca().toLowerCase();
    return this.funcionarios().filter(
      (f: Funcionario) =>
        f.nome.toLowerCase().includes(termo) ||
        f.cargo.toLowerCase().includes(termo)
    );
  });

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    sexo: ['', Validators.required],
    dataNascimento: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telefone: ['', Validators.required],
    cargo: ['', Validators.required],
    dataAdmissao: ['', Validators.required],
    cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    numero: ['', Validators.required],
    complemento: [''],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (dados: Funcionario[]) => this.funcionarios.set(dados),
      error: () => this.avisar('Erro ao carregar funcionários.', true),
    });
  }

  buscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  editar(f: Funcionario): void {
    this.editandoId.set(f.idPessoa ?? null);
    this.form.patchValue({
      ...f,
      dataNascimento: f.dataNascimento?.slice(0, 10),
      dataAdmissao: f.dataAdmissao?.slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset();
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.avisar('Preencha os campos obrigatórios corretamente.', true);
      return;
    }

    const dados = this.form.getRawValue() as Funcionario;
    const id = this.editandoId();

    if (id) {
      this.service.atualizar(id, dados).subscribe({
        next: () => this.aoSalvar('Funcionário atualizado!'),
        error: () => this.avisar('Erro ao atualizar funcionário.', true),
      });
    } else {
      this.service.cadastrar(dados).subscribe({
        next: () => this.aoSalvar('Funcionário cadastrado!'),
        error: () => this.avisar('Erro ao cadastrar funcionário.', true),
      });
    }
  }

  excluir(f: Funcionario): void {
    if (!f.idPessoa || !confirm(`Excluir ${f.nome}?`)) return;

    this.service.excluir(f.idPessoa).subscribe({
      next: () => {
        this.avisar('Funcionário excluído.', false);
        this.carregar();
      },
      error: () =>
        this.avisar('Não foi possível excluir (registro com vínculos).', true),
    });
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  private aoSalvar(texto: string): void {
    this.avisar(texto, false);
    this.cancelar();
    this.carregar();
  }

  private avisar(texto: string, comErro: boolean): void {
    this.mensagem.set(texto);
    this.erro.set(comErro);
  }
}