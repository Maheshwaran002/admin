import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnboardLogComponent } from './onboard-log.component';

describe('OnboardLogComponent', () => {
  let component: OnboardLogComponent;
  let fixture: ComponentFixture<OnboardLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnboardLogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnboardLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
