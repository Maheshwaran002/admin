import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaveSubscriptionComponent } from './save-subscription.component';

describe('SaveSubscriptionComponent', () => {
  let component: SaveSubscriptionComponent;
  let fixture: ComponentFixture<SaveSubscriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveSubscriptionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaveSubscriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
