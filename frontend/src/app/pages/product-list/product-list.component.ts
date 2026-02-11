import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent {
  products: Product[] = [];
  searchTerm = '';
  pageSize = 10;
  loading = false;
  error: string | null = null;
  openMenuId: string | null = null;

  constructor(
    private readonly productService: ProductService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  get filteredProducts(): Product[] {
    const normalized = this.searchTerm.trim().toLowerCase();
    if (!normalized) {
      return this.products;
    }

    return this.products.filter((product) => {
      const haystack =
        `${product.id} ${product.name} ${product.description}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }

  get limitedProducts(): Product[] {
    return this.filteredProducts.slice(0, this.pageSize);
  }

  get resultsCount(): number {
    return this.filteredProducts.length;
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onPageSizeChange(size: string): void {
    this.pageSize = Number(size);
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (target) {
      target.src = 'assets/logo-placeholder.svg';
    }
  }

  toggleMenu(event: MouseEvent, productId: string): void {
    event.stopPropagation();
    this.openMenuId = this.openMenuId === productId ? null : productId;
  }

  goToCreate(): void {
    this.router.navigate(['/products/new']);
  }

  goToEdit(productId: string): void {
    this.openMenuId = null;
    this.router.navigate(['/products', productId, 'edit']);
  }

  trackById(index: number, product: Product): string {
    return product.id;
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.openMenuId = null;
  }

  private loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.error = 'No pudimos cargar los productos. Intenta nuevamente.';
        this.loading = false;
      },
    });
  }
}
