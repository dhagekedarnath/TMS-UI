import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Createtickets } from './createtickets';

describe('Createtickets', () => {
  let component: Createtickets;
  let fixture: ComponentFixture<Createtickets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Createtickets],
    }).compileComponents();

    fixture = TestBed.createComponent(Createtickets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
