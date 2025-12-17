import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetBankListComponent } from './get-bank-list.component';

describe('GetBankListComponent', () => {
  let component: GetBankListComponent;
  let fixture: ComponentFixture<GetBankListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetBankListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetBankListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
