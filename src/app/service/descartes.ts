import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Descarte, DescarteForm } from '../models/descartes';

@Injectable({ providedIn: 'root' })
export class DescartesService {
  private http = inject(HttpClient);

  // Troque pelo endpoint do controller de descarte da sua API.
  private url = 'https://localhost:7077/api/Descarte';

  listar(): Observable<Descarte[]> {
    return this.http.get<Descarte[]>(this.url);
  }

  cadastrar(dados: DescarteForm): Observable<unknown> {
    return this.http.post(this.url, dados);
  }

  atualizar(id: number, dados: DescarteForm): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, dados);
  }

  excluir(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}