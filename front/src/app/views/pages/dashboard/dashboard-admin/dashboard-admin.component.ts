import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, forkJoin, of, takeUntil } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { ClasseService } from '../../../../services/classe.service';
import { ProfilService } from '../../../../services/profil.service';
import { DevoirService } from '../../../../services/devoir.service';
import { OrganisationContextService } from '../../../../services/organisation-context.service';
import { ClasseModel } from '../../../../models/classe.model';
import { ProfilModel } from '../../../../models/profil.model';
import { DevoirModel } from '../../../../models/devoir.model';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-admin.component.html',
  styleUrl: './dashboard-admin.component.scss'
})
export class DashboardAdminComponent extends MainComponent implements OnInit, OnDestroy {
  private classeService = inject(ClasseService);
  private profilService = inject(ProfilService);
  private devoirService = inject(DevoirService);
  private orgContextService = inject(OrganisationContextService);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  orgCode: string = '';

  // KPIs
  classesCount = 0;
  evaluateursCount = 0;
  gestionnairesCount = 0;
  etudiantsCount = 0;
  devoirsTerminesCount = 0;
  devoirsEnCoursCount = 0;

  // Data
  devoirsEnCours: DevoirModel[] = [];

  ngOnInit() {
    const org = this.orgContextService.getCurrentOrganisation();
    if (org) {
      this.orgId = org.id;
      this.orgCode = org.code || '';
      this.loadData();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData() {
    this.isLoading = true;

    forkJoin({
      classes: this.classeService.getAll({ organisation_id: this.orgId, active: true }).pipe(
        catchError(() => of({ data: [] }))
      ),
      profils: this.profilService.getAll({ organisation_id: this.orgId }).pipe(
        catchError(() => of({ data: [] }))
      ),
      devoirsTermines: this.devoirService.getAll({ organisation_id: this.orgId, clos: true }).pipe(
        catchError(() => of({ data: [] }))
      ),
      devoirsEnCours: this.devoirService.getAll({ organisation_id: this.orgId, clos: false, active: true }).pipe(
        catchError(() => of({ data: [] }))
      )
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        const classes: ClasseModel[] = data.classes?.data || data.classes || [];
        const profils: ProfilModel[] = data.profils?.data || data.profils || [];
        const devoirsTermines: DevoirModel[] = data.devoirsTermines?.data || data.devoirsTermines || [];
        const devoirsEnCours: DevoirModel[] = data.devoirsEnCours?.data || data.devoirsEnCours || [];

        this.classesCount = classes.filter(c => c.active).length;
        this.evaluateursCount = profils.filter((p: ProfilModel) => this.normalizeRole(p.role) === 'PROFESSEUR' && p.active).length;
        this.gestionnairesCount = profils.filter((p: ProfilModel) => this.normalizeRole(p.role) === 'GESTIONNAIRE' && p.active).length;
        this.etudiantsCount = profils.filter((p: ProfilModel) => this.normalizeRole(p.role) === 'ETUDIANT' && p.active).length;
        this.devoirsTerminesCount = devoirsTermines.length;
        this.devoirsEnCoursCount = devoirsEnCours.length;
        this.devoirsEnCours = devoirsEnCours.slice(0, 5);

        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  private normalizeRole(role?: string | null): string {
    const value = (role || '').toLowerCase();
    if (value === 'admin' || value === 'administrateur') return 'ADMINISTRATEUR';
    if (value === 'gestionaire' || value === 'gestionnaire') return 'GESTIONNAIRE';
    if (value === 'evaluateur' || value === 'professeur') return 'PROFESSEUR';
    if (value === 'etudiant') return 'ETUDIANT';
    return role || '';
  }

  get userName(): string {
    return this.authService.currentUserValue?.name || 'Administrateur';
  }

  navigateToDevoirs() {
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']);
  }
}
