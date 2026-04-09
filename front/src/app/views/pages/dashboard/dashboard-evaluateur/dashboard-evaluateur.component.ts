import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, forkJoin, takeUntil, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { ClasseService } from '../../../../services/classe.service';
import { DevoirService } from '../../../../services/devoir.service';
import { OrganisationContextService } from '../../../../services/organisation-context.service';
import { ProfilModel } from '../../../../models/profil.model';
import { DevoirModel } from '../../../../models/devoir.model';

@Component({
  selector: 'app-dashboard-evaluateur',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-evaluateur.component.html',
  styleUrl: './dashboard-evaluateur.component.scss'
})
export class DashboardEvaluateurComponent extends MainComponent implements OnInit, OnDestroy {
  private classeService = inject(ClasseService);
  private devoirService = inject(DevoirService);
  private orgContextService = inject(OrganisationContextService);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  orgCode: string = '';
  currentProfil: ProfilModel | null = null;

  // KPIs
  devoirsEnCoursCount = 0;
  devoirsTerminesCount = 0;
  classesCount = 0;

  // Data
  devoirsEnCours: DevoirModel[] = [];
  closingDeadlines: DevoirModel[] = [];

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
      devoirsEnCours: this.devoirService.getAll({ profil_id: profilId, clos: false, active: true }).pipe(catchError(() => of({ data: [] }))),
      devoirsTermines: this.devoirService.getAll({ profil_id: profilId, clos: true }).pipe(catchError(() => of({ data: [] }))),
      classes: this.classeService.getAll({ evaluateur_profil_id: profilId, active: true }).pipe(catchError(() => of({ data: [] }))),
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        const devoirsEnCours: DevoirModel[] = data.devoirsEnCours?.data || data.devoirsEnCours || [];
        const devoirsTermines: DevoirModel[] = data.devoirsTermines?.data || data.devoirsTermines || [];
        const classes = data.classes?.data || data.classes || [];

        this.devoirsEnCoursCount = devoirsEnCours.length;
        this.devoirsTerminesCount = devoirsTermines.length;
        this.classesCount = classes.length;
        this.devoirsEnCours = devoirsEnCours.slice(0, 5);

        // Devoirs closing in the next 7 days
        const now = new Date();
        const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        this.closingDeadlines = devoirsEnCours.filter(d => {
          if (!d.dateFin) return false;
          const fin = new Date(d.dateFin);
          return fin >= now && fin <= in7Days;
        });

        this.isLoading = false;
      },
      error: () => {
        this.notif.error('Erreur lors du chargement des données');
        this.isLoading = false;
      }
    });
  }

  get userName(): string {
    return this.authService.currentUserValue?.name || 'Évaluateur';
  }

  daysUntil(dateStr: string): number {
    const now = new Date();
    const date = new Date(dateStr);
    return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  navigateToNewDevoir() {
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs', 'new']);
  }

  navigateToDevoirs() {
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']);
  }
}
