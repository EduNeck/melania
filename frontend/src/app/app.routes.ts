import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'products',
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/product-list/product-list.component').then(
        (module) => module.ProductListComponent,
      ),
  },
  {
    path: 'products/new',
    loadComponent: () =>
      import('./pages/product-form/product-form.component').then(
        (module) => module.ProductFormComponent,
      ),
  },
  {
    path: 'products/:id/edit',
    loadComponent: () =>
      import('./pages/product-form/product-form.component').then(
        (module) => module.ProductFormComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'products',
  },
];
