import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/interfaces/product.interface';
import { Card } from '../../../shared/components/card/card';
import { Button } from '../../../shared/components/button/button';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, Card, Button, LoadingSpinner],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.scss'] 
})
export class ProductDetail implements OnInit {
  readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  product = signal<Product | null>(null);
  selectedImage = signal('');

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadProduct(+id);
    }
  }

  loadProduct(id: number): void {
    const product = this.productService.getProductById(id);
    if (product) {
      this.product.set(product);
      this.selectedImage.set(product.thumbnail || '');
    } else {
      console.warn('Product not found');
      this.router.navigate(['/products']);
    }
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}