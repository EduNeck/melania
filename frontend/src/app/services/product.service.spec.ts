import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch products', () => {
    const mockResponse = {
      data: [
        {
          id: 'uno',
          name: 'Producto Uno',
          description: 'Descripcion extensa',
          logo: 'logo.png',
          date_release: '2025-01-01',
          date_revision: '2026-01-01',
        },
      ],
    };

    service.getProducts().subscribe((products) => {
      expect(products.length).toBe(1);
      expect(products[0].id).toBe('uno');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/products`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should verify identifier', () => {
    service.verifyIdentifier('uno').subscribe((exists) => {
      expect(exists).toBe(true);
    });

    const req = httpMock.expectOne(
      `${environment.apiBaseUrl}/products/verification/uno`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(true);
  });
});
