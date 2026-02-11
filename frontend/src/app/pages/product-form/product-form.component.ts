import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import {
  Product,
  ProductCreatePayload,
  ProductUpdatePayload,
} from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
})
export class ProductFormComponent {
  form = this.formBuilder.group({
    id: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(10)],
    ],
    name: [
      '',
      [Validators.required, Validators.minLength(5), Validators.maxLength(100)],
    ],
    description: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200),
      ],
    ],
    logo: ['', [Validators.required]],
    date_release: ['', [Validators.required, this.releaseDateValidator()]],
    date_revision: ['', [Validators.required, this.revisionDateValidator()]],
  });

  isEditMode = false;
  loading = false;
  saving = false;
  formError: string | null = null;
  expectedRevisionDate = '';
  minReleaseDate = this.toDateInputValue(new Date());
  private productId: string | null = null;
  private originalProduct: Product | null = null;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly productService: ProductService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = Boolean(this.productId);

    if (!this.isEditMode) {
      this.form.get('id')?.addAsyncValidators(this.idExistsValidator());
      this.form.get('id')?.updateValueAndValidity();
    }

    this.form.get('date_release')?.valueChanges.subscribe((value) => {
      if (value) {
        this.expectedRevisionDate = this.addYears(value, 1);
        this.form
          .get('date_revision')
          ?.setValue(this.expectedRevisionDate, { emitEvent: false });
        this.form.get('date_revision')?.updateValueAndValidity();
      } else {
        this.expectedRevisionDate = '';
      }
    });

    if (this.isEditMode && this.productId) {
      this.loadProduct(this.productId);
    }
  }

  isInvalid(controlName: keyof Product): boolean {
    const control = this.form.get(controlName);
    return Boolean(control && control.touched && control.invalid);
  }

  getErrorMessage(controlName: keyof Product): string {
    const control = this.form.get(controlName);
    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'Este campo es obligatorio.';
    }

    if (control.errors['minlength']) {
      return `Debe tener al menos ${control.errors['minlength'].requiredLength} caracteres.`;
    }

    if (control.errors['maxlength']) {
      return `No debe superar ${control.errors['maxlength'].requiredLength} caracteres.`;
    }

    if (control.errors['idTaken']) {
      return 'El identificador ya existe. Usa uno diferente.';
    }

    if (control.errors['releasePast']) {
      return 'La fecha de liberación debe ser igual o posterior a hoy.';
    }

    if (control.errors['notOneYear']) {
      return 'La fecha de revisión debe ser exactamente un año después.';
    }

    return 'Valor inválido.';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.formError = null;

    if (this.isEditMode && this.productId) {
      const payload = this.getUpdatePayload();
      this.productService.updateProduct(this.productId, payload).subscribe({
        next: () => this.router.navigate(['/products']),
        error: () => {
          this.formError = 'No se pudo actualizar el producto.';
          this.saving = false;
        },
      });
      return;
    }

    const payload = this.getCreatePayload();
    this.productService.createProduct(payload).subscribe({
      next: () => this.router.navigate(['/products']),
      error: () => {
        this.formError = 'No se pudo crear el producto.';
        this.saving = false;
      },
    });
  }

  onReset(): void {
    this.formError = null;
    if (this.isEditMode && this.originalProduct) {
      this.form.reset(this.originalProduct);
      this.form.get('id')?.disable({ emitEvent: false });
      this.expectedRevisionDate = this.addYears(
        this.originalProduct.date_release,
        1,
      );
      return;
    }

    this.form.reset();
    this.expectedRevisionDate = '';
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  private loadProduct(id: string): void {
    this.loading = true;
    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.originalProduct = product;
        this.form.reset(product);
        this.form.get('id')?.disable({ emitEvent: false });
        this.expectedRevisionDate = this.addYears(product.date_release, 1);
        this.loading = false;
      },
      error: () => {
        this.formError = 'No se pudo cargar el producto.';
        this.loading = false;
      },
    });
  }

  private idExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) {
        return of(null);
      }

      return this.productService.verifyIdentifier(control.value).pipe(
        map((exists) => (exists ? { idTaken: true } : null)),
        catchError(() => of(null)),
      );
    };
  }

  private releaseDateValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const inputDate = this.normalizeDate(control.value);
      const today = this.normalizeDate(new Date());
      return inputDate < today ? { releasePast: true } : null;
    };
  }

  private revisionDateValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value || !this.form.get('date_release')?.value) {
        return null;
      }

      const release = this.form.get('date_release')?.value as string;
      const expected = this.addYears(release, 1);
      return control.value === expected ? null : { notOneYear: true };
    };
  }

  private getCreatePayload(): ProductCreatePayload {
    const raw = this.form.getRawValue() as Product;
    return {
      id: raw.id.trim(),
      name: raw.name.trim(),
      description: raw.description.trim(),
      logo: raw.logo.trim(),
      date_release: raw.date_release,
      date_revision: raw.date_revision,
    };
  }

  private getUpdatePayload(): ProductUpdatePayload {
    const raw = this.form.getRawValue() as Product;
    return {
      name: raw.name.trim(),
      description: raw.description.trim(),
      logo: raw.logo.trim(),
      date_release: raw.date_release,
      date_revision: raw.date_revision,
    };
  }

  private normalizeDate(value: string | Date): number {
    const date = value instanceof Date ? value : new Date(`${value}T00:00:00`);
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ).getTime();
  }

  private addYears(value: string, years: number): string {
    const date = new Date(`${value}T00:00:00`);
    date.setFullYear(date.getFullYear() + years);
    return this.toDateInputValue(date);
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
