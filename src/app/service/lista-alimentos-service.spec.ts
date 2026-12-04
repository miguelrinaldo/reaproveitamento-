import { TestBed } from '@angular/core/testing';
import { ListaAlimentosService } from './lista-alimentos-service';

describe('ListaAlimentosService', () => {
  let service: ListaAlimentosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListaAlimentosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
