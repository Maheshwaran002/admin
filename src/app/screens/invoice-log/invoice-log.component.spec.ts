import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceLogComponent } from './invoice-log.component';

describe('InvoiceLogComponent', () => {
  let component: InvoiceLogComponent;
  let fixture: ComponentFixture<InvoiceLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceLogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvoiceLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
