import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-organisation-card',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  templateUrl: './organisation-card.component.html',
  styleUrl: './organisation-card.component.scss'
})
export class OrganisationCardComponent {
  @Input() organisation: any;
  @Output() delete = new EventEmitter<number>();

  onDelete() {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette organisation ?')) {
      this.delete.emit(this.organisation.id);
    }
  }
}
