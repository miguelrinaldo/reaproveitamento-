import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producao, StatusProducao } from '../models/producao';

@Injectable({ providedIn: 'root' })
export class ProducaoService {
  private http = inject(HttpClient);
  private url = 'https://localhost:7077/api/Producao';

  listar(): Observable<Producao[]> {
    return this.http.get<Producao[]>(this.url);
  }

  cadastrar(p: Producao): Observable<unknown> {
    return this.http.post<unknown>(this.url, p);
  }

  atualizarStatus(id: number, status: StatusProducao): Observable<unknown> {
    return this.http.patch<unknown>(`${this.url}/${id}/status`, { status });
  }
}