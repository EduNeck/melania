export interface Product {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

export interface ProductResponse<T> {
  message?: string;
  data: T;
}

export type ProductCreatePayload = Product;

export type ProductUpdatePayload = Omit<Product, 'id'>;
