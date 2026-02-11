/// <reference types="jest" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { jest } from '@jest/globals';
import { of } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { ProductListComponent } from './product-list.component';

const mockProducts = [
  {
    id: 'uno',
    name: 'Tarjetas de Credito',
    description: 'Producto de consumo',
    logo: 'logo.png',
    date_release: '2025-01-01',
    date_revision: '2026-01-01',
  },
  {
    id: 'dos',
    name: 'Cuenta Ahorros',
    description: 'Producto de ahorro',
    logo: 'logo2.png',
    date_release: '2025-02-01',
    date_revision: '2026-02-01',
  },
];

describe('ProductListComponent', () => {
  let fixture: ComponentFixture<ProductListComponent>;
  let component: ProductListComponent;
  let productService: ProductService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        {
          provide: ProductService,
          useValue: {
            getProducts: jest.fn().mockReturnValue(of(mockProducts)),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService);
  });

  it('should load products on init', () => {
    component.ngOnInit();

    expect(productService.getProducts).toHaveBeenCalled();
    expect(component.products.length).toBe(2);
  });

  it('should filter products by search term', () => {
    component.products = mockProducts;

    component.onSearch('ahorros');
    expect(component.filteredProducts.length).toBe(1);
    expect(component.filteredProducts[0].id).toBe('dos');
  });
});
