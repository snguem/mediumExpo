import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../core/utils/main.component.classe';
import { ProfilService } from '../../../services/profil.service';
import { OrganisationContextService } from '../../../services/organisation-context.service';
import { RoleService } from '../../../services/role.service';
import { ProfilModel } from '../../../models/profil.model';
import { InvitationFormComponent, InvitationRole } from '../invitations/invitation-form/invitation-form.component';

@Component({
  selector: 'app-evaluateurs',
  standalone: true,
  imports: [CommonModule, FormsModule, InvitationFormComponent],
  templateUrl: './evaluateurs.component.html',
  styleUrl: './evaluateurs.component.scss'
})
export class EvaluateursComponent extends MainComponent implements OnInit, OnDestroy {
  private profilService = inject(ProfilService);
  private orgContextService = inject(OrganisationContextService);
  private roleService = inject(RoleService);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  currentRole = '';
  currentProfilId: number | null = null;

  // Data
  evaluateurs: ProfilModel[] = [];
  filteredEvaluateurs: ProfilModel[] = [];

  // Filters
  activeFilter: 'all' | 'active' | 'inactive' = 'active';
  searchQuery = '';

  // Invitation modal
  showInvitationModal = false;
  readonly invitationRole: InvitationRole = 'PROFESSEUR';

  ngOnInit() {
    this.roleService.currentRole$.pipe(takeUntil(this.destroy$)).subscribe(role => {
      this.currentRole = this.roleService.normalizeRole(role || '');
    });

    this.orgContextService.currentProfil$
      .pipe(takeUntil(this.destroy$))
      .subscribe(profil => {
        if (profil) this.currentProfilId = profil.id;
      });

    this.orgContextService.currentOrganisation$
      .pipe(takeUntil(this.destroy$))
      .subscribe(org => {
        if (!org) return;
        this.orgId = org.id;
        this.loadEvaluateurs();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEvaluateurs() {
    if (!this.orgId) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    this.profilService.getAll({ organisation_id: this.orgId, role: 'evaluateur' })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.evaluateurs = response?.data || response || [];
          this.applyFilters();
          this.isLoading = false;
        },
        error: () => {
          this.notif.error('Erreur lors du chargement des évaluateurs');
          this.isLoading = false;
        }
      });
  }

  applyFilters() {
    let result = [...this.evaluateurs];

    if (this.activeFilter === 'active') {
      result = result.filter(p => p.active);
    } else if (this.activeFilter === 'inactive') {
      result = result.filter(p => !p.active);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(p =>
        p.user?.name?.toLowerCase().includes(q) ||
        p.user?.email?.toLowerCase().includes(q) ||
        p.user?.username?.toLowerCase().includes(q)
      );
    }

    this.filteredEvaluateurs = result;
  }

  onSearchInput() {
    this.applyFilters();
  }

  setActiveFilter(filter: 'all' | 'active' | 'inactive') {
    this.activeFilter = filter;
    this.applyFilters();
  }

  getInitials(profil: ProfilModel): string {
    const name = profil.user?.name || profil.user?.username || '';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  }

  openInvitationModal() { this.showInvitationModal = true; }
  closeInvitationModal() { this.showInvitationModal = false; }
  onInvitationSuccess() {
    this.showInvitationModal = false;
    this.loadEvaluateurs();
  }

  get isAdmin(): boolean {
    return this.currentRole === 'ADMINISTRATEUR' || this.currentRole === 'ADMIN';
  }

  get isGestionnaire(): boolean {
    return this.currentRole === 'GESTIONNAIRE';
  }

  get canInvite(): boolean {
    return this.isAdmin || this.isGestionnaire;
  }

  get classeProfilId(): number | null {
    return this.isGestionnaire ? this.currentProfilId : null;
  }
}
