import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, forkJoin, takeUntil, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { ClasseService } from '../../../../services/classe.service';
import { ProfilService } from '../../../../services/profil.service';
import { DevoirService } from '../../../../services/devoir.service';
import { RestitutionService } from '../../../../services/restitution.service';
import { OrganisationContextService } from '../../../../services/organisation-context.service';
import { ProfilModel } from '../../../../models/profil.model';
import { DevoirModel } from '../../../../models/devoir.model';

@Component({
  selector: 'app-dashboard-gestionnaire',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-gestionnaire.component.html',
  styleUrl: './dashboard-gestionnaire.component.scss'
})
export class DashboardGestionnaireComponent extends MainComponent implements OnInit, OnDestroy {
  private classeService = inject(ClasseService);
  private profilService = inject(ProfilService);
  private devoirService = inject(DevoirService);
  private restitutionService = inject(RestitutionService);
  private orgContextService = inject(OrganisationContextService);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  orgCode: string = '';
  currentProfil: ProfilModel | null = null;

  // KPIs
  classesCount = 0;
  etudiantsCount = 0;
  devoirsEnCoursCount = 0;
  devoirsTerminesCount = 0;

  // Data
  recentDevoirs: DevoirModel[] = [];

  ngOnInit() {
    this.orgContextService.currentOrganisation$.pipe(takeUntil(this.destroy$)).subscribe(org => {
      if (!org) return;
      this.orgId = org.id;
      this.orgCode = org.code || '';
    });

    this.orgContextService.currentProfil$.pipe(takeUntil(this.destroy$)).subscribe(profil => {
      this.currentProfil = profil;
      if (profil) {
        this.loadData(profil.id);
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(profilId: number) {
    this.isLoading = true;

    forkJoin({
      classes: this.classeService.getAll({ profil_id: profilId, active: true }).pipe(catchError(() => of({ data: [] }))),
      devoirsEnCours: this.devoirService.getAll({ gestionnaire_profil_id: profilId, clos: false, active: true }).pipe(catchError(() => of({ data: [] }))),
      devoirsTermines: this.devoirService.getAll({ gestionnaire_profil_id: profilId, clos: true }).pipe(catchError(() => of({ data: [] }))),
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        const classes = data.classes?.data || data.classes || [];
        const devoirsEnCours: DevoirModel[] = data.devoirsEnCours?.data || data.devoirsEnCours || [];
        const devoirsTermines: DevoirModel[] = data.devoirsTermines?.data || data.devoirsTermines || [];

        this.classesCount = classes.length;
        this.devoirsEnCoursCount = devoirsEnCours.length;
        this.devoirsTerminesCount = devoirsTermines.length;
        this.recentDevoirs = devoirsEnCours.slice(0, 5);

        // Count students from classes
        this.etudiantsCount = classes.reduce((total: number, c: any) =>
          total + (c.membreClasses?.length || 0), 0);

        this.isLoading = false;
      },
      error: () => {
        this.notif.error('Erreur lors du chargement des données');
        this.isLoading = false;
      }
    });
  }

  get userName(): string {
    return this.authService.currentUserValue?.name || 'Gestionnaire';
  }

  navigateToNewDevoir() {
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs', 'new']);
  }

  navigateToDevoirs() {
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']);
  }
}
