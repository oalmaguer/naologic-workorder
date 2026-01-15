import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateWorkorder } from './create-workorder';

describe('CreateWorkorder', () => {
  let component: CreateWorkorder;
  let fixture: ComponentFixture<CreateWorkorder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateWorkorder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateWorkorder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
