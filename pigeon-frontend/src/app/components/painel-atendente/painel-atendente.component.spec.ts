import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PainelAtendenteComponent } from './painel-atendente.component';

describe('PainelAtendenteComponent', () => {
  let component: PainelAtendenteComponent;
  let fixture: ComponentFixture<PainelAtendenteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PainelAtendenteComponent]
    });
    fixture = TestBed.createComponent(PainelAtendenteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
