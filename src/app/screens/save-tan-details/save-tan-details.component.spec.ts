import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaveTanDetailsComponent } from './save-tan-details.component';

describe('SaveTanDetailsComponent', () => {
  let component: SaveTanDetailsComponent;
  let fixture: ComponentFixture<SaveTanDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveTanDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaveTanDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
