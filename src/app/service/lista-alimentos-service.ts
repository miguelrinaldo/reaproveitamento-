import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Alimento } from '../models/alimento';

@Injectable({ providedIn: 'root' })
export class ListaAlimentosService {
  private http = inject(HttpClient);

  // Mesmo endpoint da lista de produtos. Troque se a API tiver um específico para alimentos.
  private url = 'https://localhost:7077/api/ProdutoItem';

  listar(): Observable<Alimento[]> {
    return this.http.get<Alimento[]>(this.url);
  }
}