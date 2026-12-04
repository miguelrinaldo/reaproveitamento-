import { ComponentFixture, TestBed } from '@angular/core/testing';
import{ ProducaoPage } from './producao';

describe('ProducaoPage', () => {
  let component: ProducaoPage;
  let fixture: ComponentFixture<ProducaoPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProducaoPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ProducaoPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
