import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.html',
  styleUrls: ['./card.scss'] 
})
export class Card {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() hoverable = false;
  @Input() noPadding = false;
  @Input() showFooter = false;
  @Input() headerTemplate = false;
}
