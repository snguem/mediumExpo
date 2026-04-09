import { Routes } from '@angular/router';
import { AuthGuard } from './core/guard/auth.guard';
import { LandingComponent } from './views/pages/landing/landing.component';
import { LoginComponent } from './views/pages/authentication/login/login.component';
import { RegisterComponent } from './views/pages/authentication/register/register.component';
import { AuthLayoutComponent } from './views/layouts/auth-layout/auth-layout.component';
import { OrganisationManagementComponent } from './views/pages/organisation/organisation-management/organisation-management.component';
import { InvitationsComponent } from './views/pages/invitations/invitations.component';
import { RoleDashboardLayoutComponent } from './views/layouts/role-dashboard-layout/role-dashboard-layout.component';
import { RoleDashboardComponent } from './views/pages/role-dashboard/role-dashboard.component';
import { ClassesComponent } from './views/pages/classes/classes.component';
import { EvaluateursComponent } from './views/pages/evaluateurs/evaluateurs.component';
import { GestionnairesComponent } from './views/pages/gestionnaires/gestionnaires.component';
import { DevoirsComponent } from './views/pages/devoirs/devoirs.component';
import { DevoirFormComponent } from './views/pages/devoirs/devoir-form/devoir-form.component';
import { DevoirDetailComponent } from './views/pages/devoirs/devoir-detail/devoir-detail.component';

export const routes: Routes = [
  {
    path: 'landing',
    component: LandingComponent
  },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        component: LoginComponent
      },
      {
        path: 'register',
        component: RegisterComponent
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    children: [
      {
        path: 'organisations',
        component: OrganisationManagementComponent
      },
      {
        path: 'invitations',
        component: InvitationsComponent
      },
      {
        path: 'org',
        canActivate: [AuthGuard],
        children: [
          {
            path: ':code',
            component: RoleDashboardLayoutComponent,
            children: [
              {
                path: '',
                component: RoleDashboardComponent,
                pathMatch: 'full'
              },
              {
                path: 'classes',
                component: ClassesComponent
              },
              {
                path: 'evaluateurs',
                component: EvaluateursComponent
              },
              {
                path: 'gestionnaires',
                component: GestionnairesComponent
              },
              {
                path: 'devoirs',
                children: [
                  {
                    path: '',
                    component: DevoirsComponent,
                    pathMatch: 'full'
                  },
                  {
                    path: 'new',
                    component: DevoirFormComponent
                  },
                  {
                    path: ':devoirId',
                    component: DevoirDetailComponent
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        path: '',
        redirectTo: 'organisations',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'landing'
  }
];
