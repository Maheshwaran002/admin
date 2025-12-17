import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetServiceProviderComponent } from './get-service-provider.component';

describe('GetServiceProviderComponent', () => {
  let component: GetServiceProviderComponent;
  let fixture: ComponentFixture<GetServiceProviderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetServiceProviderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetServiceProviderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
