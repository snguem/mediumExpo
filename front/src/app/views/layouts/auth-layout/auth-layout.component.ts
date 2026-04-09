import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss'
})
export class AuthLayoutComponent {
  features = [
    { icon: 'bx bx-group', text: 'Gestion centralisée des classes et groupes' },
    { icon: 'bx bx-task', text: 'Suivi des devoirs et restitutions' },
    { icon: 'bx bx-bar-chart-alt-2', text: 'Notation et évaluation intégrées' },
    { icon: 'bx bx-shield-quarter', text: 'Rôles et permissions granulaires' }
  ];
}
