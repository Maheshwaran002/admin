import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetCompanyBankComponent } from './get-company-bank.component';

describe('GetCompanyBankComponent', () => {
  let component: GetCompanyBankComponent;
  let fixture: ComponentFixture<GetCompanyBankComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetCompanyBankComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetCompanyBankComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
