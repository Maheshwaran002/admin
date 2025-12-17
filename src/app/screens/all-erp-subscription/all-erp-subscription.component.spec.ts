import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllErpSubscriptionComponent } from './all-erp-subscription.component';

describe('AllErpSubscriptionComponent', () => {
  let component: AllErpSubscriptionComponent;
  let fixture: ComponentFixture<AllErpSubscriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllErpSubscriptionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllErpSubscriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
