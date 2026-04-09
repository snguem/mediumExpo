import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { RoleService } from '../../../services/role.service';
import { DashboardAdminComponent } from '../dashboard/dashboard-admin/dashboard-admin.component';
import { DashboardGestionnaireComponent } from '../dashboard/dashboard-gestionnaire/dashboard-gestionnaire.component';
import { DashboardEvaluateurComponent } from '../dashboard/dashboard-evaluateur/dashboard-evaluateur.component';
import { DashboardEtudiantComponent } from '../dashboard/dashboard-etudiant/dashboard-etudiant.component';

@Component({
  selector: 'app-role-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardAdminComponent,
    DashboardGestionnaireComponent,
    DashboardEvaluateurComponent,
    DashboardEtudiantComponent
  ],
  template: `
    <ng-container [ngSwitch]="currentRole">
      <app-dashboard-admin *ngSwitchCase="'ADMINISTRATEUR'"></app-dashboard-admin>
      <app-dashboard-gestionnaire *ngSwitchCase="'GESTIONNAIRE'"></app-dashboard-gestionnaire>
      <app-dashboard-evaluateur *ngSwitchCase="'PROFESSEUR'"></app-dashboard-evaluateur>
      <app-dashboard-etudiant *ngSwitchCase="'ETUDIANT'"></app-dashboard-etudiant>
      <div *ngSwitchDefault class="loading-role">
        <i class="bx bx-loader-alt bx-spin"></i>
      </div>
    </ng-container>
  `,
  styles: [`.loading-role { display:flex; justify-content:center; padding:64px; color:var(--text-muted); i { font-size:32px; } }`]
})
export class RoleDashboardComponent implements OnInit, OnDestroy {
  private roleService = inject(RoleService);
  private destroy$ = new Subject<void>();

  currentRole: string = '';

  ngOnInit() {
    this.roleService.currentRole$.pipe(takeUntil(this.destroy$)).subscribe(role => {
      this.currentRole = role || '';
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
