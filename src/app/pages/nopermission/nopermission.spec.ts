import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Nopermission } from './nopermission';

describe('Nopermission', () => {
  let component: Nopermission;
  let fixture: ComponentFixture<Nopermission>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Nopermission],
    }).compileComponents();

    fixture = TestBed.createComponent(Nopermission);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
