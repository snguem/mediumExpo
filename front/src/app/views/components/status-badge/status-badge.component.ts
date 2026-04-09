import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss'
})
export class StatusBadgeComponent {
  @Input() active: boolean = true;
  @Input() size: 'sm' | 'md' = 'sm';

  get statusText(): string {
    return this.active ? 'Actif' : 'Inactif';
  }

  get statusClass(): string {
    return this.active ? 'status-active' : 'status-inactive';
  }
}
