import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/interfaces/product.interface';
import { Card } from '../../../shared/components/card/card';
import { Button } from '../../../shared/components/button/button';
import { InputData } from '../../../shared/components/input-data/input-data';
import { DataTable, TableColumn, PageEvent } from '../../../shared/components/data-table/data-table';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Card,
    Button,
    InputData,
    DataTable,
    ConfirmDialog
  ],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.scss'] 
})
export class ProductList implements OnInit {
  readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  products = signal<Product[]>([]);
  totalProducts = signal(0);
  currentPage = signal(0);
  pageSize = 10;

  searchQuery = signal('');
  showDeleteDialog = signal(false);
  selectedProduct = signal<Product | null>(null);
  isDeleting = signal(false);

  private searchSubject = new Subject<string>();

  columns: TableColumn[] = [
    { key: 'title', header: 'Title' },
    { key: 'brand', header: 'Brand' },
    { key: 'category', header: 'Category' },
    { key: 'price', header: 'Price' },
    { key: 'stock', header: 'Stock' },
  ];

  ngOnInit(): void {
    this.loadProducts();

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(query => {
      this.searchQuery.set(query);
      this.currentPage.set(0);
      this.loadProducts();
    });
  }

  private getFilteredProducts(): Product[] {
    const query = this.searchQuery().toLowerCase();
    const allProducts = this.productService.getProducts();
    return allProducts.filter(p =>
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }

  loadProducts(): void {
    const filtered = this.getFilteredProducts();
    const start = this.currentPage() * this.pageSize;
    const end = start + this.pageSize;

    this.products.set(filtered.slice(start, end));
    this.totalProducts.set(filtered.length);
  }

  onSearch(query: string): void {
    this.searchSubject.next(query);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.loadProducts();
  }

  addProduct(): void {
    this.router.navigate(['/products/new']);
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  editProduct(product: Product): void {
    this.router.navigate(['/products', product.id, 'edit']);
  }

  confirmDelete(product: Product): void {
    this.selectedProduct.set(product);
    this.showDeleteDialog.set(true);
  }

  deleteProduct(): void {
    const product = this.selectedProduct();
    if (!product) return;

    this.isDeleting.set(true);
    this.productService.deleteProduct(product.id);
    this.loadProducts();

    this.showDeleteDialog.set(false);
    this.isDeleting.set(false);
    this.selectedProduct.set(null);
  }
}