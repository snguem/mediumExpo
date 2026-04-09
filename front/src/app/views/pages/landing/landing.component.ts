import { Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent implements OnInit {
  private authService = inject(AuthService);

  isNavScrolled = false;
  mobileMenuOpen = false;
  isUserLoggedIn = false;

  features = [
    {
      icon: 'bx bx-task',
      title: 'Gestion des devoirs',
      description: 'Créez, assignez et suivez les devoirs individuels ou en groupe. Définissez des dates limites et centralisez les consignes.'
    },
    {
      icon: 'bx bx-group',
      title: 'Groupes & Classes',
      description: 'Organisez vos classes, créez des groupes de travail et gérez les membres via un système d\'invitations par email.'
    },
    {
      icon: 'bx bx-cloud-upload',
      title: 'Restitutions centralisées',
      description: 'Les étudiants déposent fichiers, liens et descriptions. Tout est centralisé et accessible en un clic.'
    },
    {
      icon: 'bx bx-star',
      title: 'Notation & Évaluation',
      description: 'Notez les groupes et les étudiants individuellement. Générez des relevés de notes complets automatiquement.'
    },
    {
      icon: 'bx bx-envelope',
      title: 'Invitations intelligentes',
      description: 'Invitez étudiants et professeurs par email ISM. Les invités peuvent à leur tour inviter d\'autres membres.'
    },
    {
      icon: 'bx bx-shield-quarter',
      title: 'Rôles & Permissions',
      description: 'Administrateurs, attachés de classe, professeurs et étudiants : chaque rôle a ses droits et son espace dédié.'
    }
  ];

  roles = [
    {
      icon: 'bx bx-cog',
      title: 'Administrateur',
      subtitle: 'Contrôle total',
      items: [
        'Gestion des attachés de classe',
        'Attribution des classes',
        'Supervision des professeurs'
      ]
    },
    {
      icon: 'bx bx-briefcase',
      title: 'Attaché de classe',
      subtitle: 'Coordination pédagogique',
      items: [
        'Ajout d\'étudiants aux classes',
        'Création de devoirs & groupes',
        'Suivi des restitutions et notes'
      ]
    },
    {
      icon: 'bx bx-chalkboard',
      title: 'Professeur',
      subtitle: 'Évaluation & suivi',
      items: [
        'Consultation des devoirs assignés',
        'Notation individuelle & de groupe',
        'Clôture des devoirs'
      ]
    },
    {
      icon: 'bx bx-book-reader',
      title: 'Étudiant',
      subtitle: 'Apprentissage simplifié',
      items: [
        'Consultation des devoirs',
        'Dépôt de restitutions',
        'Intégration par invitation'
      ]
    }
  ];

  stats = [
    { value: '100%', label: 'Centralisé', icon: 'bx bx-target-lock' },
    { value: '4', label: 'Rôles distincts', icon: 'bx bx-user-check' },
    { value: '∞', label: 'Classes & devoirs', icon: 'bx bx-infinite' },
    { value: '0', label: 'Papier gaspillé', icon: 'bx bx-leaf' }
  ];

  steps = [
    { number: '01', icon: 'bx bx-building-house', title: 'Créez votre organisation', description: 'Configurez votre espace ISM en quelques clics et invitez votre équipe pédagogique.' },
    { number: '02', icon: 'bx bx-sitemap', title: 'Structurez vos classes', description: 'Ajoutez des classes, assignez des attachés et invitez les étudiants par email ISM.' },
    { number: '03', icon: 'bx bx-rocket', title: 'Lancez les devoirs', description: 'Créez des devoirs individuels ou en groupe, définissez les consignes et les échéances.' },
    { number: '04', icon: 'bx bx-bar-chart-alt-2', title: 'Évaluez & suivez', description: 'Consultez les restitutions, notez les étudiants et générez vos relevés de notes.' }
  ];

  ngOnInit() {
    this.isUserLoggedIn = !!this.authService.currentUserValue;
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isNavScrolled = window.scrollY > 50;
  }

  scrollTo(selector: string) {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }
}
