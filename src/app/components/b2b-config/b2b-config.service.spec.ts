import { TestBed } from '@angular/core/testing';

import { B2bConfigService } from './b2b-config.service';

describe('B2bConfigService', () => {
  let service: B2bConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(B2bConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
