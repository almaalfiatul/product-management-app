import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { Card } from '../../../shared/components/card/card';
import { Button } from '../../../shared/components/button/button';
import { InputData } from '../../../shared/components/input-data/input-data';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    Card,
    Button,
    InputData
  ],
  templateUrl: './product-form.html',
  styleUrls: ['./product-form.scss'] 
})
export class ProductForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  productForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    price: [null, [Validators.required, Validators.min(0)]],
    stock: [null, [Validators.required, Validators.min(0)]],
    brand: ['', Validators.required],
    category: ['', Validators.required]
  });

  isEditMode = signal(false);
  isSubmitting = signal(false);
  categories = signal<string[]>([]);
  productId = signal<number | null>(null);

  ngOnInit(): void {
    this.categories.set(['Electronics', 'Clothing', 'Books', 'Furniture', 'Toys']);

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode.set(true);
      this.productId.set(+id);
      this.loadProduct(+id);
    }
  }

  loadProduct(id: number): void {
    const product = this.productService.getProductById(id); 
    if (product) {
      this.productForm.patchValue({
        title: product.title,
        description: product.description,
        price: product.price,
        stock: product.stock,
        brand: product.brand,
        category: product.category
      });
    } else {
      console.warn('Product not found');
      this.router.navigate(['/products']);
    }
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const formData = this.productForm.value;

    if (this.isEditMode()) {
      this.productService.updateProduct(this.productId()!, formData);
    } else {
      this.productService.createProduct(formData);
    }

    this.isSubmitting.set(false);
    this.router.navigate(['/products']);
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field?.touched && field?.errors) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      if (field.errors['min']) return `${fieldName} must be at least ${field.errors['min'].min}`;
    }
    return '';
  }
}