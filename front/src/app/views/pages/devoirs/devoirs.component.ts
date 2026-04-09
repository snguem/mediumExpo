import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../core/utils/main.component.classe';
import { DevoirService } from '../../../services/devoir.service';
import { OrganisationContextService } from '../../../services/organisation-context.service';
import { RoleService } from '../../../services/role.service';
import { DevoirModel } from '../../../models/devoir.model';
import { ProfilModel } from '../../../models/profil.model';

@Component({
  selector: 'app-devoirs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './devoirs.component.html',
  styleUrl: './devoirs.component.scss'
})
export class DevoirsComponent extends MainComponent implements OnInit, OnDestroy {
  private devoirService = inject(DevoirService);
  private orgContextService = inject(OrganisationContextService);
  private roleService = inject(RoleService);
  private activatedRoute = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  orgCode: string = '';
  currentRole: string = '';
  currentProfil: ProfilModel | null = null;

  // Data
  devoirs: DevoirModel[] = [];
  filteredDevoirs: DevoirModel[] = [];

  // Filters
  statusFilter: 'all' | 'open' | 'closed' = 'open';
  searchQuery = '';

  // Info modal (admin: minimal view)
  showInfoModal = false;
  selectedDevoir: DevoirModel | null = null;

  ngOnInit() {
    // Extract code (orgCode) directly from route params (more reliable)
    this.activatedRoute.parent?.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.orgCode = params['code'] || '';
    });

    this.orgContextService.currentOrganisation$.pipe(takeUntil(this.destroy$)).subscribe(org => {
      if (!org) return;
      this.orgId = org.id;
      if (!this.orgCode) {
        this.orgCode = org.code || '';
      }
      // Load devoirs when org changes and role is set
      if (this.currentRole) {
        this.loadDevoirs();
      }
    });

    this.orgContextService.currentProfil$.pipe(takeUntil(this.destroy$)).subscribe(profil => {
      this.currentProfil = profil;
    });

    this.roleService.getCurrentRole().pipe(takeUntil(this.destroy$)).subscribe(role => {
      this.currentRole = role;
      // Load devoirs when role changes and org is set
      if (this.orgId) {
        this.loadDevoirs();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDevoirs() {
    // Guard: ensure we have required data
    if (!this.orgId) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    const filters: any = { organisation_id: this.orgId };

    if (this.currentRole === 'GESTIONNAIRE') {
      if (this.currentProfil) filters['gestionnaire_profil_id'] = this.currentProfil.id;
    } else if (this.currentRole === 'PROFESSEUR') {
      if (this.currentProfil) filters['evaluateur_profil_id'] = this.currentProfil.id;
    } else if (this.currentRole === 'ETUDIANT') {
      if (this.currentProfil) filters['membre_profil_id'] = this.currentProfil.id;
    }

    this.devoirService.getAll(filters).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        this.devoirs = response?.data || response || [];
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.notif.error('Erreur lors du chargement des devoirs');
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    let result = [...this.devoirs];

    if (this.statusFilter === 'open') {
      result = result.filter(d => !d.clos && d.active);
    } else if (this.statusFilter === 'closed') {
      result = result.filter(d => d.clos);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(d => d.name?.toLowerCase().includes(q));
    }

    this.filteredDevoirs = result;
  }

  onSearchInput() {
    this.applyFilters();
  }

  setStatusFilter(status: 'all' | 'open' | 'closed') {
    this.statusFilter = status;
    this.applyFilters();
  }

  openInfoModal(devoir: DevoirModel) {
    this.selectedDevoir = devoir;
    this.showInfoModal = true;
  }

  closeInfoModal() {
    this.showInfoModal = false;
    this.selectedDevoir = null;
  }

  navigateToNewDevoir() {
    if (!this.orgCode) {
      this.notif.error('Organisation non chargée, veuillez réessayer');
      return;
    }
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs', 'new']);
  }

  navigateToDevoir(devoir: DevoirModel) {
    if (!this.orgCode || !devoir.id) return;
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs', devoir.id]);
  }

  daysUntilClose(dateStr?: string): number | null {
    if (!dateStr) return null;
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  }

  get canCreate(): boolean {
    return this.currentRole === 'GESTIONNAIRE' || this.currentRole === 'PROFESSEUR';
  }

  get isAdmin(): boolean { return this.currentRole === 'ADMINISTRATEUR'; }
}
