import { ComponentFixture, TestBed } from '@angular/core/testing';

import { B2BSurveyComponent } from './b2-bsurvey.component';

describe('B2BSurveyComponent', () => {
  let component: B2BSurveyComponent;
  let fixture: ComponentFixture<B2BSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [B2BSurveyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(B2BSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
