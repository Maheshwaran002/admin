import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaveBlockDetailsComponent } from './save-block-details.component';

describe('SaveBlockDetailsComponent', () => {
  let component: SaveBlockDetailsComponent;
  let fixture: ComponentFixture<SaveBlockDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveBlockDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaveBlockDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
