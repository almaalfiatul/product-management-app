import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading-spinner.html',
  styleUrls: ['./loading-spinner.scss'] 
})
export class LoadingSpinner {
  @Input() size = 40;
  @Input() fullscreen = false;
  @Input() message = '';
}
