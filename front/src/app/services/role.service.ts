import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ProfilService } from './profil.service';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

export interface RoleBadgeInfo {
  label: string;
  color: string;
  bgColor: string;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private profilService = inject(ProfilService);
  private activatedRoute = inject(ActivatedRoute);
  private authService = inject(AuthService);

  /**
   * Normalize backend role values (lowercase) to frontend constants (uppercase French)
   */
  normalizeRole(role: string): string {
    const roleMap: { [key: string]: string } = {
      'admin': 'ADMINISTRATEUR',
      'gestionaire': 'GESTIONNAIRE',
      'gestionnaire': 'GESTIONNAIRE',
      'evaluateur': 'PROFESSEUR',
      'professeur': 'PROFESSEUR',
      'etudiant': 'ETUDIANT',
    };
    return roleMap[role?.toLowerCase()] || role || '';
  }

  private currentRoleSubject = new BehaviorSubject<string | null>(null);
  public currentRole$ = this.currentRoleSubject.asObservable();

  private currentOrgIdSubject = new BehaviorSubject<number | null>(null);
  public currentOrgId$ = this.currentOrgIdSubject.asObservable();

  private currentOrgCodeSubject = new BehaviorSubject<string | null>(null);
  public currentOrgCode$ = this.currentOrgCodeSubject.asObservable();

  // Role constants
  readonly ROLE_ADMIN = 'ADMINISTRATEUR';
  readonly ROLE_GESTIONNAIRE = 'GESTIONNAIRE';
  readonly ROLE_EVALUATEUR = 'PROFESSEUR';
  readonly ROLE_ETUDIANT = 'ETUDIANT';

  constructor() {
    this.initializeFromRoute();
  }

  /**
   * Initialize role and org code from route params
   */
  private initializeFromRoute() {
    this.activatedRoute.params.subscribe(params => {
      if (params['code']) {
        this.currentOrgCodeSubject.next(params['code']);
      }
    });
  }

  /**
   * Set current organization ID (used internally for API calls)
   */
  setCurrentOrgId(orgId: number): void {
    this.currentOrgIdSubject.next(orgId);
  }

  /**
   * Set current organization code (used in URL navigation)
   */
  setCurrentOrgCode(code: string): void {
    this.currentOrgCodeSubject.next(code);
  }

  /**
   * Get current org ID
   */
  getCurrentOrgId(): number | null {
    return this.currentOrgIdSubject.value;
  }

  /**
   * Get current org code
   */
  getCurrentOrgCode(): string | null {
    return this.currentOrgCodeSubject.value;
  }

  /**
   * Load current role from ProfilService based on org ID
   */
  loadCurrentRole(): Observable<string> {
    const orgId = this.getCurrentOrgId();
    if (!orgId) {
      return of('');
    }

    const userId = this.authService.currentUserValue?.id;

    return this.profilService.getAll().pipe(
      map((response: any) => {
        const profils = response?.data || response || [];
        const currentProfil = profils.find(
          (p: any) => p.organisation_id === orgId && (!userId || p.user_id === userId)
        );
        return this.normalizeRole(currentProfil?.role || '');
      }),
      tap((role: string) => this.currentRoleSubject.next(role))
    );
  }

  /**
   * Get current role (cached or from stream)
   */
  getCurrentRole(): Observable<string> {
    const currentRole = this.currentRoleSubject.value;
    if (currentRole) {
      return of(currentRole);
    }
    return this.loadCurrentRole();
  }

  /**
   * Check if user has a specific role
   */
  hasRole(role: string): Observable<boolean> {
    return this.getCurrentRole().pipe(
      map((currentRole: string) => currentRole === role)
    );
  }

  /**
   * Check if user has any of the provided roles
   */
  hasAnyRole(roles: string[]): Observable<boolean> {
    return this.getCurrentRole().pipe(
      map((currentRole: string) => roles.includes(currentRole))
    );
  }

  /**
   * Check if user is admin
   */
  isAdmin(): Observable<boolean> {
    return this.hasRole(this.ROLE_ADMIN);
  }

  /**
   * Check if user is gestionnaire
   */
  isGestionnaire(): Observable<boolean> {
    return this.hasRole(this.ROLE_GESTIONNAIRE);
  }

  /**
   * Check if user is evaluateur
   */
  isEvaluateur(): Observable<boolean> {
    return this.hasRole(this.ROLE_EVALUATEUR);
  }

  /**
   * Check if user is student
   */
  isEtudiant(): Observable<boolean> {
    return this.hasRole(this.ROLE_ETUDIANT);
  }

  /**
   * Get role badge info (label, color)
   */
  getRoleBadgeInfo(role: string): RoleBadgeInfo {
    const badgeMap: { [key: string]: RoleBadgeInfo } = {
      [this.ROLE_ADMIN]: {
        label: 'Administrateur',
        color: 'var(--red)',
        bgColor: 'var(--red-soft)'
      },
      [this.ROLE_GESTIONNAIRE]: {
        label: 'Gestionnaire',
        color: 'var(--blue)',
        bgColor: 'var(--blue-soft)'
      },
      [this.ROLE_EVALUATEUR]: {
        label: 'Évaluateur',
        color: 'var(--purple)',
        bgColor: 'var(--purple-soft)'
      },
      [this.ROLE_ETUDIANT]: {
        label: 'Étudiant',
        color: 'var(--green)',
        bgColor: 'var(--green-soft)'
      }
    };

    return badgeMap[role] || {
      label: 'Inconnu',
      color: 'var(--text-secondary)',
      bgColor: 'var(--border-light)'
    };
  }

  /**
   * Get sidebar menu items based on role — uses org code for URLs
   */
  getSidebarMenuItems(role: string): Array<{ label: string; icon: string; path: string }> {
    const orgCode = this.getCurrentOrgCode();
    const baseUrl = `/dashboard/org/${orgCode}`;

    const roleMenuMap: { [key: string]: Array<{ label: string; icon: string; path: string }> } = {
      [this.ROLE_ADMIN]: [
        { label: 'Tableau de bord', icon: 'bx bx-grid-alt', path: `${baseUrl}` },
        { label: 'Classes', icon: 'bx bx-book', path: `${baseUrl}/classes` },
        { label: 'Gestionnaires', icon: 'bx bx-briefcase', path: `${baseUrl}/gestionnaires` },
        { label: 'Évaluateurs', icon: 'bx bx-user-check', path: `${baseUrl}/evaluateurs` },
        { label: 'Devoirs', icon: 'bx bx-task', path: `${baseUrl}/devoirs` }
      ],
      [this.ROLE_GESTIONNAIRE]: [
        { label: 'Tableau de bord', icon: 'bx bx-grid-alt', path: `${baseUrl}` },
        { label: 'Classes', icon: 'bx bx-book', path: `${baseUrl}/classes` },
        { label: 'Devoirs', icon: 'bx bx-task', path: `${baseUrl}/devoirs` },
        { label: 'Évaluateurs', icon: 'bx bx-user-check', path: `${baseUrl}/evaluateurs` }
      ],
      [this.ROLE_EVALUATEUR]: [
        { label: 'Tableau de bord', icon: 'bx bx-grid-alt', path: `${baseUrl}` },
        { label: 'Devoirs', icon: 'bx bx-task', path: `${baseUrl}/devoirs` },
        { label: 'Classes', icon: 'bx bx-book', path: `${baseUrl}/classes` }
      ],
      [this.ROLE_ETUDIANT]: [
        { label: 'Tableau de bord', icon: 'bx bx-grid-alt', path: `${baseUrl}` },
        { label: 'Devoirs', icon: 'bx bx-task', path: `${baseUrl}/devoirs` },
        { label: 'Classes', icon: 'bx bx-book', path: `${baseUrl}/classes` }
      ]
    };

    return roleMenuMap[role] || [];
  }

  /**
   * Check if role can access a page
   */
  canAccessPage(page: string, role: string): boolean {
    const allowedPages: { [key: string]: string[] } = {
      [this.ROLE_ADMIN]: ['dashboard', 'classes', 'gestionnaires', 'evaluateurs', 'devoirs'],
      [this.ROLE_GESTIONNAIRE]: ['dashboard', 'classes', 'devoirs', 'evaluateurs'],
      [this.ROLE_EVALUATEUR]: ['dashboard', 'devoirs', 'classes'],
      [this.ROLE_ETUDIANT]: ['dashboard', 'devoirs', 'classes']
    };

    return allowedPages[role]?.includes(page) || false;
  }

  /**
   * Check if role can create devoir
   */
  canCreateDevoir(role: string): boolean {
    return [this.ROLE_GESTIONNAIRE, this.ROLE_EVALUATEUR].includes(role);
  }

  /**
   * Check if role can manage gestionnaires
   */
  canManageGestionnaires(role: string): boolean {
    return role === this.ROLE_ADMIN;
  }

  /**
   * Reset role on org change
   */
  resetRole(): void {
    this.currentRoleSubject.next(null);
  }
}
