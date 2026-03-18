import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Card } from '../../shared/components/card/card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Card],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'] 
})
export class Home {
  readonly authService = inject(AuthService);

  recentActivity = [
    { id: 1, icon: '📦', message: 'New product "iPhone 15" added', time: '2 minutes ago' },
    { id: 2, icon: '✏️', message: 'Product "MacBook Pro" updated', time: '1 hour ago' },
    { id: 3, icon: '🗑️', message: 'Product "Old Item" deleted', time: '3 hours ago' },
    { id: 4, icon: '👤', message: 'New user registered', time: '5 hours ago' },
  ];

  trackById(index: number, item: any) {
    return item.id;
  }
}
