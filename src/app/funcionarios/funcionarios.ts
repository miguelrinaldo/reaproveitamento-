import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Funcionario, FuncionarioForm} from '../models/funcionario';
import { FuncionariosService } from '../service/funcionario-service';

const EXEMPLOS: Funcionario[] = [
  {
    idPessoa: 1,
    nome: 'Marina Souza',
    cpf: '12345678901',
    sexo: 'F',
    dataNascimento: '1992-04-18',
    email: 'marina@reaproveitamento.com',
    telefone: '79999990001',
    cargo: 'Gerente de operações',
    dataAdmissao: '2024-02-01',
    cep: '49000000',
    numero: '120',
    complemento: 'Sala 2',
  },
  {
    idPessoa: 2,
    nome: 'Carlos Menezes',
    cpf: '98765432100',
    sexo: 'M',
    dataNascimento: '1988-11-03',
    email: 'carlos@reaproveitamento.com',
    telefone: '79999990002',
    cargo: 'Estoquista',
    dataAdmissao: '2025-06-16',
    cep: '49010000',
    numero: '45',
    complemento: '',
  },
];

@Component({
  selector: 'app-funcionarios',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './funcionarios.html',
  styleUrl: './funcionarios.css',
})
export class Funcionarios implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(FuncionariosService);

  funcionarios = signal<Funcionario[]>([]);
  termo = signal('');
  usandoExemplo = signal(false);
  mensagem = signal('');
  erro = signal(false);
  editandoId = signal<number | null>(null);

  total = computed(() => this.funcionarios().length);

  filtradas = computed(() => {
    const t = this.termo().trim().toLowerCase();
    if (!t) return this.funcionarios();
    return this.funcionarios().filter((f) =>
      [f.nome, f.cpf, f.cargo, f.email].some((v) => (v ?? '').toLowerCase().includes(t)),
    );
  });

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    sexo: ['', Validators.required],
    dataNascimento: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telefone: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
    cargo: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    dataAdmissao: ['', Validators.required],
    cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    numero: ['', [Validators.required, Validators.maxLength(10)]],
    complemento: ['', Validators.maxLength(50)],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (lista) => {
        this.funcionarios.set(lista);
        this.usandoExemplo.set(false);
      },
      error: () => {
        this.funcionarios.set(EXEMPLOS);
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

    const dados = this.form.getRawValue();
    const id = this.editandoId();

    if (this.usandoExemplo()) {
      this.salvarLocal(dados, id);
      return;
    }

    const chamada = id === null ? this.service.cadastrar(dados) : this.service.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.avisar(id === null ? 'Funcionário cadastrado.' : 'Funcionário atualizado.');
        this.cancelar();
        this.carregar();
      },
      error: (e: HttpErrorResponse) => this.avisar(this.textoErro(e), true),
    });
  }

  editar(f: Funcionario): void {
    this.editandoId.set(f.idPessoa);
    this.form.setValue({
      nome: f.nome ?? '',
      cpf: f.cpf ?? '',
      sexo: f.sexo ?? '',
      dataNascimento: (f.dataNascimento ?? '').slice(0, 10),
      email: f.email ?? '',
      telefone: f.telefone ?? '',
      cargo: f.cargo ?? '',
      dataAdmissao: (f.dataAdmissao ?? '').slice(0, 10),
      cep: f.cep ?? '',
      numero: f.numero ?? '',
      complemento: f.complemento ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset();
  }

  excluir(f: Funcionario): void {
    if (!confirm(`Excluir o funcionário ${f.nome}?`)) return;

    if (this.usandoExemplo()) {
      this.funcionarios.update((l) => l.filter((x) => x.idPessoa !== f.idPessoa));
      this.avisar('Funcionário excluído.');
      return;
    }

    this.service.excluir(f.idPessoa).subscribe({
      next: () => {
        this.avisar('Funcionário excluído.');
        this.carregar();
      },
      error: (e: HttpErrorResponse) => this.avisar(this.textoErro(e), true),
    });
  }

  formatarCpf(cpf: string): string {
    return cpf?.length === 11 ? cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : (cpf ?? '');
  }

  // Modo exemplo: a API está fora do ar, então altera só a lista na tela.
  private salvarLocal(dados: FuncionarioForm, id: number | null): void {
    if (id === null) {
      const proximo = Math.max(0, ...this.funcionarios().map((x) => x.idPessoa)) + 1;
      this.funcionarios.update((l) => [...l, { idPessoa: proximo, ...dados }]);
      this.avisar('Funcionário cadastrado (exemplo).');
    } else {
      this.funcionarios.update((l) => l.map((x) => (x.idPessoa === id ? { idPessoa: id, ...dados } : x)));
      this.avisar('Funcionário atualizado (exemplo).');
    }
    this.cancelar();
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
        return 'Funcionário não encontrado.';
      case 409:
        return 'Operação bloqueada: já existe um cadastro com esses dados ou o funcionário tem registros vinculados.';
      default:
        return 'Erro inesperado ao falar com a API. Tente novamente.';
    }
  }
}