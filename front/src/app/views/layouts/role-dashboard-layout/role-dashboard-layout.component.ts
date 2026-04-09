import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../core/utils/main.component.classe';
import { OrganisationModel } from '../../../models/organisation.model';
import { InvitationModel } from '../../../models/invitation.model';
import { RoleService } from '../../../services/role.service';
import { OrganisationContextService } from '../../../services/organisation-context.service';
import { InvitationService } from '../../../services/invitation.service';

@Component({
  selector: 'app-role-dashboard-layout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './role-dashboard-layout.component.html',
  styleUrl: './role-dashboard-layout.component.scss'
})
export class RoleDashboardLayoutComponent extends MainComponent implements OnInit, OnDestroy {
  private roleService = inject(RoleService);
  private orgContextService = inject(OrganisationContextService);
  private invitationService = inject(InvitationService);
  private activatedRoute = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  // State
  currentRole: string = '';
  currentOrganisation: OrganisationModel | null = null;
  organisations: OrganisationModel[] = [];
  filteredOrganisations: OrganisationModel[] = [];
  sidebarOpen = true;
  showOrgDropdown = false;

  // Notifications
  invitations: InvitationModel[] = [];
  showNotifications = false;
  showUserMenu = false;
  searchOrgQuery = '';
  isLoading = true;
  sidebarMenuItems: Array<{ label: string; icon: string; path: string }> = [];

  ngOnInit() {
    this.loadContext();
    this.setupRouteListener();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load organization context and role
   */
  private loadContext() {
    // Get org code from route params
    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const code = params['code'];
        if (code) {
          this.roleService.setCurrentOrgCode(code);
          this.roleService.resetRole();
          this.loadOrganisationData(code);
        }
      });
  }

  /**
   * Load organisation data and profil by code
   */
  private loadOrganisationData(code: string) {
    this.isLoading = true;

    this.orgContextService.switchOrganisationByCode(code)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (org) => {
          this.currentOrganisation = org;
          this.roleService.setCurrentOrgId(org.id);
          this.loadUserOrganisations();
          this.loadCurrentRole();
          this.isLoading = false;
        },
        error: (err: any) => {
          this.notif.error('Erreur lors du chargement de l\'organisation');
          console.error('Error:', err);
          this.isLoading = false;
        }
      });

    this.loadInvitations();
  }

  /**
   * Load user's organizations for dropdown
   */
  private loadUserOrganisations() {
    this.orgContextService.getUserOrganisations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (orgs) => {
          this.organisations = orgs;
          this.filteredOrganisations = orgs;
        }
      });
  }

  /**
   * Load current role and setup sidebar
   */
  private loadCurrentRole() {
    this.roleService.getCurrentRole()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (role) => {
          this.currentRole = role;
          this.sidebarMenuItems = this.roleService.getSidebarMenuItems(role);
        }
      });
  }

  /**
   * Load pending invitations for current user
   */
  loadInvitations() {
    const userEmail = this.authService.currentUserValue?.username || this.authService.currentUserValue?.email || '';
    if (!userEmail) return;
    this.invitationService.getAll({ email_destinataire: userEmail, confirmer: false, active: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.invitations = response?.data || response || [];
        }
      });
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  }

  closeNotifications() {
    this.showNotifications = false;
  }

  acceptInvitation(invitation: InvitationModel) {
    this.invitationService.accept(invitation.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.success('Invitation acceptée !');
        this.invitations = this.invitations.filter(i => i.id !== invitation.id);
      },
      error: (err: any) => {
        this.notif.error(err?.error?.message || 'Erreur lors de l\'acceptation');
      }
    });
  }

  declineInvitation(invitation: InvitationModel) {
    this.invitationService.decline(invitation.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.info('Invitation refusée');
        this.invitations = this.invitations.filter(i => i.id !== invitation.id);
      },
      error: (err: any) => {
        this.notif.error(err?.error?.message || 'Erreur lors du refus');
      }
    });
  }

  /**
   * Setup route listener for sidebar state
   */
  private setupRouteListener() {
    this.router.events
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Close org dropdown on navigation
        this.showOrgDropdown = false;
      });
  }

  /**
   * Toggle sidebar visibility (mobile)
   */
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  /**
   * Toggle organization dropdown
   */
  toggleOrgDropdown() {
    this.showOrgDropdown = !this.showOrgDropdown;
    if (this.showOrgDropdown) {
      this.searchOrgQuery = '';
      this.filteredOrganisations = this.organisations;
    }
  }

  /**
   * Close organization dropdown
   */
  closeOrgDropdown() {
    this.showOrgDropdown = false;
  }

  /**
   * Search organizations
   */
  searchOrganisations(query: string) {
    this.searchOrgQuery = query;

    if (!query.trim()) {
      this.filteredOrganisations = this.organisations;
    } else {
      const q = query.toLowerCase();
      this.filteredOrganisations = this.organisations.filter(org =>
        org.name?.toLowerCase().includes(q) ||
        org.code?.toLowerCase().includes(q)
      );
    }
  }

  /**
   * Switch to organization — navigates using org code
   */
  switchOrganisation(org: OrganisationModel) {
    if (org.code === this.currentOrganisation?.code) {
      this.closeOrgDropdown();
      return;
    }

    this.router.navigate(['/dashboard/org', org.code]).then(() => {
      this.closeOrgDropdown();
    });
  }

  /**
   * Navigate to all organisations
   */
  goToAllOrganisations() {
    this.router.navigate(['/dashboard/organisations']);
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/landing']);
  }

  /**
   * Get role badge info
   */
  getRoleBadgeInfo() {
    return this.roleService.getRoleBadgeInfo(this.currentRole);
  }

  /**
   * Get current user name
   */
  getCurrentUserName(): string {
    return this.authService.currentUserValue?.name || 'Utilisateur';
  }

  /**
   * Get role icon
   */
  getRoleIcon(): string {
    const iconMap: { [key: string]: string } = {
      'ADMINISTRATEUR': 'bx bxs-crown',
      'GESTIONNAIRE': 'bx bxs-briefcase',
      'PROFESSEUR': 'bx bxs-user-check',
      'ETUDIANT': 'bx bxs-book-reader'
    };
    return iconMap[this.currentRole] || 'bx bx-user';
  }
}
