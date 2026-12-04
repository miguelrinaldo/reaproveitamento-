import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoriasmodels';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  private url = 'https://localhost:7077/api/Categoria';

  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.url);
  }

  cadastrar(c: Categoria): Observable<unknown> {
    return this.http.post<unknown>(this.url, c);
  }

  atualizar(id: number, c: Categoria): Observable<unknown> {
    return this.http.put<unknown>(`${this.url}/${id}`, c);
  }

  excluir(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.url}/${id}`);
  }
}
