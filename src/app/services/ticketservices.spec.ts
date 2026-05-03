import { TestBed } from '@angular/core/testing';

import { Ticketservices } from './ticketservices';

describe('Ticketservices', () => {
  let service: Ticketservices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Ticketservices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
