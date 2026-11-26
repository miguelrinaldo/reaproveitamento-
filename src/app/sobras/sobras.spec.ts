import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sobras } from './sobras';

describe('Sobras', () => {
  let component: Sobras;
  let fixture: ComponentFixture<Sobras>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sobras],
    }).compileComponents();

    fixture = TestBed.createComponent(Sobras);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
