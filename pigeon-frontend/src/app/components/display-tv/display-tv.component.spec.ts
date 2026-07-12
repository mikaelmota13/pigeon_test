import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisplayTvComponent } from './display-tv.component';

describe('DisplayTvComponent', () => {
  let component: DisplayTvComponent;
  let fixture: ComponentFixture<DisplayTvComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DisplayTvComponent]
    });
    fixture = TestBed.createComponent(DisplayTvComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
