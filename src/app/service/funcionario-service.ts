import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Funcionario, FuncionarioForm } from '../models/funcionario';

@Injectable({ providedIn: 'root' })
export class FuncionariosService {
  private http = inject(HttpClient);

  // Troque pelo endpoint do controller de funcionário da sua API.
  private url = 'https://localhost:7077/api/Funcionario';

  listar(): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(this.url);
  }

  buscarPorId(id: number): Observable<Funcionario> {
    return this.http.get<Funcionario>(`${this.url}/${id}`);
  }

  cadastrar(dados: FuncionarioForm): Observable<unknown> {
    return this.http.post(this.url, dados);
  }

  atualizar(id: number, dados: FuncionarioForm): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, dados);
  }

  excluir(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}