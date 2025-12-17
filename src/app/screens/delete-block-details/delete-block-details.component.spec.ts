import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteBlockDetailsComponent } from './delete-block-details.component';

describe('DeleteBlockDetailsComponent', () => {
  let component: DeleteBlockDetailsComponent;
  let fixture: ComponentFixture<DeleteBlockDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteBlockDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteBlockDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
