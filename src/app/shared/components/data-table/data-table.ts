import { Component, Input, Output, EventEmitter, ContentChildren, QueryList, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingSpinner } from '../loading-spinner/loading-spinner';

export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  width?: string;
  template?: TemplateRef<any>;
}

export interface PageEvent {
  pageIndex: number;
  pageSize: number;
  length: number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, LoadingSpinner],
  templateUrl: './data-table.html',
  styleUrls: ['./data-table.scss'] 
})
export class DataTable<T = any> {
  @Input() columns: TableColumn[] = [];
  @Input() data: T[] = [];
  @Input() loading = false;
  @Input() emptyMessage = 'No data available';
  @Input() showActions = false;
  @Input() showView = true;
  @Input() showEdit = true;
  @Input() showDelete = true;
  @Input() showPagination = false;
  @Input() total = 0;
  @Input() pageSize = 10;
  @Input() currentPage = 0;
  @Input() trackByKey = 'id';

  @Output() rowClick = new EventEmitter<T>();
  @Output() view = new EventEmitter<T>();
  @Output() edit = new EventEmitter<T>();
  @Output() delete = new EventEmitter<T>();
  @Output() pageChange = new EventEmitter<PageEvent>();

  get startIndex(): number {
    return this.currentPage * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.total);
  }

  get totalPages(): number {
    return Math.ceil(this.total / this.pageSize);
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(0, this.currentPage - 2);
    const end = Math.min(this.totalPages, start + 5);
    
    for (let i = start; i < end; i++) {
      pages.push(i);
    }
    return pages;
  }

  trackByFn(item: T): any {
    return (item as any)[this.trackByKey];
  }

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => o?.[p], obj);
  }

  onRowClick(row: T): void {
    this.rowClick.emit(row);
  }

  onView(row: T, event: Event): void {
    event.stopPropagation();
    this.view.emit(row);
  }

  onEdit(row: T, event: Event): void {
    event.stopPropagation();
    this.edit.emit(row);
  }

  onDelete(row: T, event: Event): void {
    event.stopPropagation();
    this.delete.emit(row);
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.pageChange.emit({
        pageIndex: page,
        pageSize: this.pageSize,
        length: this.total
      });
    }
  }
}