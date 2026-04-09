import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin } from 'rxjs';
import { switchMap, tap, map, shareReplay } from 'rxjs/operators';
import { OrganisationModel } from '../models/organisation.model';
import { ProfilModel } from '../models/profil.model';
import { OrganisationService } from './organisation.service';
import { ProfilService } from './profil.service';
import { AuthService } from '../core/auth/auth.service';
import { RoleService } from './role.service';

@Injectable({
  providedIn: 'root'
})
export class OrganisationContextService {
  private organisationService = inject(OrganisationService);
  private profilService = inject(ProfilService);
  private authService = inject(AuthService);
  private roleService = inject(RoleService);

  // Currently selected organization
  private currentOrganisationSubject = new BehaviorSubject<OrganisationModel | null>(null);
  public currentOrganisation$ = this.currentOrganisationSubject.asObservable();

  // Current user's profile in the org
  private currentProfilSubject = new BehaviorSubject<ProfilModel | null>(null);
  public currentProfil$ = this.currentProfilSubject.asObservable();

  // User's list of organizations (cached)
  private userOrganisationsSubject = new BehaviorSubject<OrganisationModel[]>([]);
  public userOrganisations$ = this.userOrganisationsSubject.asObservable().pipe(shareReplay(1));

  /**
   * Load user's organizations (ALL organizations regardless of role)
   */
  loadUserOrganisations(): Observable<OrganisationModel[]> {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) {
      return new Observable(obs => {
        obs.next([]);
        obs.complete();
      });
    }

    return this.organisationService.getAllByUserId(currentUser.id!).pipe(
      map((response: any) => {
        const orgs = response?.data || response || [];
        return orgs;
      }),
      tap(orgs => this.userOrganisationsSubject.next(orgs)),
      shareReplay(1)
    );
  }

  /**
   * Get user's organizations (from cache or load)
   */
  getUserOrganisations(): Observable<OrganisationModel[]> {
    const cached = this.userOrganisationsSubject.value;
    if (cached && cached.length > 0) {
      return new Observable(obs => {
        obs.next(cached);
        obs.complete();
      });
    }
    return this.loadUserOrganisations();
  }

  /**
   * Switch to a different organization by code and load its context
   */
  switchOrganisationByCode(code: string): Observable<OrganisationModel> {
    return this.loadUserOrganisations().pipe(
      switchMap(orgs => {
        const org = orgs.find(o => o.code === code);
        if (!org) {
          throw new Error(`Organisation with code "${code}" not found`);
        }
        return this.switchOrganisation(org.id);
      })
    );
  }

  /**
   * Switch to a different organization and load its context
   */
  switchOrganisation(orgId: number): Observable<OrganisationModel> {
    return this.organisationService.getId(orgId).pipe(
      tap((response: any) => {
        const org = response?.payload || response;
        this.currentOrganisationSubject.next(org);
      }),
      switchMap(org => this.loadCurrentProfil(orgId)),
      map(() => this.currentOrganisationSubject.value as OrganisationModel)
    );
  }

  /**
   * Get current organization
   */
  getCurrentOrganisation(): OrganisationModel | null {
    return this.currentOrganisationSubject.value;
  }

  /**
   * Get current profil in org
   */
  getCurrentProf(): Observable<ProfilModel | null> {
    const cached = this.currentProfilSubject.value;
    if (cached) {
      return new Observable(obs => {
        obs.next(cached);
        obs.complete();
      });
    }
    return this.currentProfil$;
  }

  /**
   * Load current profil for organization
   */
  private loadCurrentProfil(orgId: number): Observable<ProfilModel> {
    const userId = this.authService.currentUserValue?.id;
    return this.profilService.getAll().pipe(
      map((response: any) => {
        const profils = response?.data || response || [];
        const currentUserProfile = profils.find(
          (p: any) => p.organisation_id === orgId && (!userId || p.user_id === userId)
        );
        if (currentUserProfile) {
          currentUserProfile.role = this.roleService.normalizeRole(currentUserProfile.role);
        }
        return currentUserProfile;
      }),
      tap(profil => this.currentProfilSubject.next(profil))
    );
  }

  /**
   * Get organization by ID from the user's list
   */
  getOrganisationById(orgId: number): Observable<OrganisationModel | null> {
    return this.getUserOrganisations().pipe(
      map(orgs => orgs.find(o => o.id === orgId) || null)
    );
  }

  /**
   * Get current role in organisation
   */
  getCurrentRole(): string | null {
    return this.currentProfilSubject.value?.role || null;
  }

  /**
   * Search organizations by name
   */
  searchOrganisations(query: string): Observable<OrganisationModel[]> {
    if (!query.trim()) {
      return this.getUserOrganisations();
    }

    return this.getUserOrganisations().pipe(
      map(orgs => {
        const q = query.toLowerCase();
        return orgs.filter(org =>
          org.name?.toLowerCase().includes(q) ||
          org.code?.toLowerCase().includes(q)
        );
      })
    );
  }

  /**
   * Clear context (on logout or org switch)
   */
  clearContext(): void {
    this.currentOrganisationSubject.next(null);
    this.currentProfilSubject.next(null);
  }
}
