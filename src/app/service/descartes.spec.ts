import { TestBed } from '@angular/core/testing';
import { Descartes } from './descartes';

describe('Descartes', () => {
  let service: Descartes;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Descartes);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
