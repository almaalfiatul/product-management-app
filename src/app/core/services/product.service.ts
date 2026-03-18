import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Product } from '../interfaces/product.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products: Product[] = [];
  private idCounter = 1;

  getProducts(): Product[] {
    return [...this.products];
  }

  getProductById(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  createProduct(data: Partial<Product>): Product {
    const newProduct: Product = {
      id: this.idCounter++,
      title: data.title || '',
      description: data.description || '',
      price: data.price || 0,
      stock: data.stock || 0,
      brand: data.brand || '',
      category: data.category || '',
      thumbnail: data.thumbnail || ''
    };
    this.products.push(newProduct);
    return newProduct;
  }

  updateProduct(id: number, data: Partial<Product>): Product | undefined {
    const product = this.getProductById(id);
    if (!product) return undefined;
    Object.assign(product, data);
    return product;
  }

  deleteProduct(id: number): void {
    this.products = this.products.filter(p => p.id !== id);
  }
}