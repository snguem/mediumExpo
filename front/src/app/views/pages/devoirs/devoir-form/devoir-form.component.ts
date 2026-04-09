import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { DevoirService } from '../../../../services/devoir.service';
import { ProfilService } from '../../../../services/profil.service';
import { ClasseService } from '../../../../services/classe.service';
import { ClasseDevoirService } from '../../../../services/classe-devoir.service';
import { OrganisationContextService } from '../../../../services/organisation-context.service';
import { RoleService } from '../../../../services/role.service';
import { ProfilModel } from '../../../../models/profil.model';
import { ClasseModel } from '../../../../models/classe.model';

@Component({
  selector: 'app-devoir-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './devoir-form.component.html',
  styleUrl: './devoir-form.component.scss'
})
export class DevoirFormComponent extends MainComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private devoirService = inject(DevoirService);
  private profilService = inject(ProfilService);
  private classeService = inject(ClasseService);
  private classeDevoirService = inject(ClasseDevoirService);
  private orgContextService = inject(OrganisationContextService);
  private roleService = inject(RoleService);
  private activatedRoute = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  orgId: number = 0;
  orgCode: string = '';
  currentRole: string = '';
  currentProfil: ProfilModel | null = null;
  evaluateurs: ProfilModel[] = [];
  availableClasses: ClasseModel[] = [];
  selectedClasseIds: number[] = [];
  isSubmitting = false;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    type: ['individuel', Validators.required],
    dateFin: ['', Validators.required],
    evaluateur_profil_id: [null]
  });

  ngOnInit() {
    // Extract code (orgCode) directly from route params (more reliable than waiting for Observable)
    this.activatedRoute.parent?.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.orgCode = params['code'] || '';
    });

    this.orgContextService.currentOrganisation$.pipe(takeUntil(this.destroy$)).subscribe(org => {
      if (org) {
        this.orgId = org.id;
        if (!this.orgCode) {
          this.orgCode = org.code || '';
        }
        this.loadClasses();
        if (this.currentRole === 'GESTIONNAIRE') {
          this.loadEvaluateurs();
        }
      }
    });

    this.orgContextService.currentProfil$.pipe(takeUntil(this.destroy$)).subscribe(profil => {
      this.currentProfil = profil;
    });

    this.roleService.getCurrentRole().pipe(takeUntil(this.destroy$)).subscribe((role: string) => {
      this.currentRole = role;

      if (role === 'GESTIONNAIRE' && this.orgId) {
        this.loadEvaluateurs();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEvaluateurs() {
    if (!this.orgId) return;
    this.profilService.getAll({ organisation_id: this.orgId, role: 'evaluateur', active: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.evaluateurs = response?.data || response || [];
        }
      });
  }

  private loadClasses() {
    if (!this.orgId) return;
    this.classeService.getAll({ organisation_id: this.orgId, active: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.availableClasses = response?.data || response || [];
        }
      });
  }

  toggleClasse(classeId: number) {
    const idx = this.selectedClasseIds.indexOf(classeId);
    if (idx >= 0) {
      this.selectedClasseIds.splice(idx, 1);
    } else {
      this.selectedClasseIds.push(classeId);
    }
  }

  isClasseSelected(classeId: number): boolean {
    return this.selectedClasseIds.includes(classeId);
  }

  submit() {
    if (this.form.invalid || this.isSubmitting || !this.orgCode) {
      if (!this.orgCode) {
        this.notif.error('Organisation non chargée, veuillez réessayer');
      }
      return;
    }

    this.isSubmitting = true;

    const formValue = this.form.value;
    const now = new Date();
    
    const payload: any = {
      name: formValue.name,
      description: formValue.description || '',
      type: formValue.type,
      dateDebut: this.formatDate(now), // Today
      dateFin: this.formatDate(new Date(formValue.dateFin)), // Convert datetime-local to date
      organisation_id: this.orgId,
      active: true,
    };

    // Gestionnaire assigns evaluateur, Evaluateur auto-fills
    if (this.currentRole === 'GESTIONNAIRE' && formValue.evaluateur_profil_id) {
      payload['profil_id'] = formValue.evaluateur_profil_id;
    } else if (this.currentRole === 'PROFESSEUR' && this.currentProfil) {
      payload['profil_id'] = this.currentProfil.id;
    }

    this.devoirService.create(payload).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        const devoirId = response?.data?.id;
        if (devoirId && this.selectedClasseIds.length > 0) {
          this.attachClasses(devoirId);
        } else {
          this.notif.success('Devoir créé avec succès');
          this.navigateToDevoir(devoirId);
          this.isSubmitting = false;
        }
      },
      error: (err: any) => {
        console.error('Erreur création devoir:', err);
        this.notif.error(err?.error?.message || 'Erreur lors de la création du devoir');
        this.isSubmitting = false;
      }
    });
  }

  private attachClasses(devoirId: number) {
    let completed = 0;
    const total = this.selectedClasseIds.length;
    this.selectedClasseIds.forEach(classeId => {
      this.classeDevoirService.create({ classe_id: classeId, devoir_id: devoirId } as any)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            completed++;
            if (completed === total) {
              this.notif.success('Devoir créé avec succès');
              this.navigateToDevoir(devoirId);
              this.isSubmitting = false;
            }
          },
          error: () => {
            completed++;
            if (completed === total) {
              this.notif.success('Devoir créé (certaines classes n\'ont pas pu être liées)');
              this.navigateToDevoir(devoirId);
              this.isSubmitting = false;
            }
          }
        });
    });
  }

  private navigateToDevoir(devoirId?: number) {
    if (devoirId) {
      this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs', devoirId]);
    } else {
      this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']);
    }
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  cancel() {
    if (!this.orgCode) {
      this.router.navigate(['/']);
      return;
    }
    this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']);
  }

  get isGestionnaire(): boolean { return this.currentRole === 'GESTIONNAIRE'; }
  get isEvaluateur(): boolean { return this.currentRole === 'PROFESSEUR'; }
}
