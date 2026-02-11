/// <reference types="jest" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { jest } from '@jest/globals';
import { of } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { ProductFormComponent } from './product-form.component';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let component: ProductFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        {
          provide: ProductService,
          useValue: {
            verifyIdentifier: jest.fn().mockReturnValue(of(false)),
            createProduct: jest.fn().mockReturnValue(of({})),
            updateProduct: jest.fn().mockReturnValue(of({})),
            getProduct: jest.fn().mockReturnValue(of(null)),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
  });

  it('should mark release date in the past as invalid', () => {
    component.form.get('date_release')?.setValue('2000-01-01');
    component.form.get('date_release')?.markAsTouched();

    const errors = component.form.get('date_release')?.errors;
    expect(errors?.['releasePast']).toBe(true);
  });

  it('should require revision date exactly one year after release', () => {
    component.form.get('date_release')?.setValue('2030-01-01');
    component.form.get('date_revision')?.setValue('2029-12-31');
    component.form.get('date_revision')?.markAsTouched();

    const errors = component.form.get('date_revision')?.errors;
    expect(errors?.['notOneYear']).toBe(true);
  });
});
