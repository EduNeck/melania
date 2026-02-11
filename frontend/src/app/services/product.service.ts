import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  Product,
  ProductCreatePayload,
  ProductResponse,
  ProductUpdatePayload,
} from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http
      .get<{ data: Product[] }>(`${this.baseUrl}/products`)
      .pipe(map((response) => response.data));
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  verifyIdentifier(id: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${this.baseUrl}/products/verification/${id}`,
    );
  }

  createProduct(payload: ProductCreatePayload): Observable<Product> {
    return this.http
      .post<ProductResponse<Product>>(`${this.baseUrl}/products`, payload)
      .pipe(map((response) => response.data));
  }

  updateProduct(
    id: string,
    payload: ProductUpdatePayload,
  ): Observable<ProductUpdatePayload> {
    return this.http
      .put<
        ProductResponse<ProductUpdatePayload>
      >(`${this.baseUrl}/products/${id}`, payload)
      .pipe(map((response) => response.data));
  }
}
