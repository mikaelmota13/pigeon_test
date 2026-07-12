import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotemTabletComponent } from './totem-tablet.component';

describe('TotemTabletComponent', () => {
  let component: TotemTabletComponent;
  let fixture: ComponentFixture<TotemTabletComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TotemTabletComponent]
    });
    fixture = TestBed.createComponent(TotemTabletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
