import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Assingedtickets } from './assingedtickets';

describe('Assingedtickets', () => {
  let component: Assingedtickets;
  let fixture: ComponentFixture<Assingedtickets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Assingedtickets],
    }).compileComponents();

    fixture = TestBed.createComponent(Assingedtickets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
