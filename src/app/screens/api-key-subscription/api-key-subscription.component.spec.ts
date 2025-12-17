import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiKeySubscriptionComponent } from './api-key-subscription.component';

describe('ApiKeySubscriptionComponent', () => {
  let component: ApiKeySubscriptionComponent;
  let fixture: ComponentFixture<ApiKeySubscriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApiKeySubscriptionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApiKeySubscriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
