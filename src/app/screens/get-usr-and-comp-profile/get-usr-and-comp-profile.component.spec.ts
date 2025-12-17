import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetUsrAndCompProfileComponent } from './get-usr-and-comp-profile.component';

describe('GetUsrAndCompProfileComponent', () => {
  let component: GetUsrAndCompProfileComponent;
  let fixture: ComponentFixture<GetUsrAndCompProfileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetUsrAndCompProfileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetUsrAndCompProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
