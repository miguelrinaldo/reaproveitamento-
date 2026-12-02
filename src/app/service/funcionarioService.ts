import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Funcionario } from '../models/painel-funcionario';

@Injectable({ providedIn: 'root' })
export class FuncionarioService {
  private http = inject(HttpClient);
  private url = 'https://localhost:7077/api/Funcionario';

  listar(): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(this.url);
  }

  cadastrar(f: Funcionario): Observable<unknown> {
    return this.http.post<unknown>(this.url, f);
  }

  atualizar(id: number, f: Funcionario): Observable<unknown> {
    return this.http.put<unknown>(`${this.url}/${id}`, f);
  }

  excluir(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.url}/${id}`);
  }
}
