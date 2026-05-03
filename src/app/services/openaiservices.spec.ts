import { TestBed } from '@angular/core/testing';

import { Openaiservices } from './openaiservices';

describe('Openaiservices', () => {
  let service: Openaiservices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Openaiservices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
