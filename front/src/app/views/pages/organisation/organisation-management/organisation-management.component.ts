import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import { ToastrService } from 'ngx-toastr';
import { Subject, debounceTime, distinctUntilChanged, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { OrganisationModel } from '../../../../models/organisation.model';
import { OrganisationService } from '../../../../services/organisation.service';
import { UserService } from '../../../../services/user.service';
import { InvitationService } from '../../../../services/invitation.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { UserModel } from '../../../../models/user.model';
import { InvitationModel } from '../../../../models/invitation.model';
import { OrganisationFormComponent } from '../organisation-form/organisation-form.component';
import { OrganisationContextService } from '../../../../services/organisation-context.service';

@Component({
  selector: 'app-organisation-management',
  standalone: true,
  imports: [CommonModule, FormsModule, OrganisationFormComponent],
  templateUrl: './organisation-management.component.html',
  styleUrl: './organisation-management.component.scss'
})
export class OrganisationManagementComponent extends MainComponent implements OnInit, OnDestroy {
  private organisationService = inject(OrganisationService);
  private invitationService = inject(InvitationService);
  private orgContextService = inject(OrganisationContextService);
  private auth = inject(AuthService);
  private destroy$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();

  organisations: OrganisationModel[] = [];
  filteredOrganisations: OrganisationModel[] = [];
  currentUser = this.auth.currentUserValue;
  invitations: InvitationModel[] = [];
  recentInvitations: InvitationModel[] = [];
  searchQuery: string = '';
  isLoading = false;
  showCreateModal = false;
  showInvitationsOverlay = false;
  showUserMenu = false;

  roles_string :any= {
    "admin":"ADMINISTRATEUR",
    "evaluateur":"EVALUATEUR",
    "gestionaire":"GESTIONAIRE",
    "etudiant":"ETUDIANT"
  }

  ngOnInit() {
    this.loadOrganisations();

    // Debounce search
    this.searchSubject$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.filterOrganisations(query);
    });
  }

  navigateToOrganisation(code: string) {
    this.orgContextService.switchOrganisationByCode(code);
    this.router.navigate(['/dashboard/org', code]);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrganisations() {
    this.isLoading = true;
    const userEmail = this.auth.currentUserValue?.username || this.auth.currentUserValue?.email || '';

    forkJoin({
      organisations: this.organisationService.getAllByUserId(this.auth.currentUserValue!.id!),
      invitations: this.invitationService.getAll({ email_destinataire: userEmail, confirmer: false, active: true })
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response: any) => {
        this.isLoading = false;
        this.organisations = response.organisations.data || [];
        this.filteredOrganisations = [...this.organisations];

        // Load invitations
        const allInvitations = response.invitations?.data || [];
        this.invitations = allInvitations;
        this.recentInvitations = this.invitations.slice(0, 3);
      },
      error: (error) => {
        this.isLoading = false;
        this.notif.error('Erreur lors de la récupération des données');
        console.error('Error:', error);
      }
    });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.searchSubject$.next(query);
  }

  filterOrganisations(query: string) {
    if (!query.trim()) {
      this.filteredOrganisations = [...this.organisations];
    } else {
      const q = query.toLowerCase();
      this.filteredOrganisations = this.organisations.filter(org =>
        org.name?.toLowerCase().includes(q) ||
        org.code?.toLowerCase().includes(q)
      );
    }
  }

  openCreateModal() {
    this.showCreateModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  onOrganisationCreated() {
    this.closeCreateModal();
    this.loadOrganisations();
  }

  onOrganisationDeleted(orgId: number) {
    this.organisations = this.organisations.filter(org => org.id !== orgId);
    this.filteredOrganisations = this.filteredOrganisations.filter(org => org.id !== orgId);
    this.notif.success('Organisation supprimée');
  }

  toggleInvitationsOverlay() {
    this.showInvitationsOverlay = !this.showInvitationsOverlay;
  }

  closeInvitationsOverlay() {
    this.showInvitationsOverlay = false;
  }

  viewAllInvitations() {
    this.router.navigate(['/dashboard/invitations']);
  }

  acceptInvitation(invitation: InvitationModel) {
    this.invitationService.accept(invitation.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res: any) => {
        this.notif.success('Invitation acceptée !');
        // Remove from local list immediately
        this.invitations = this.invitations.filter(i => i.id !== invitation.id);
        this.recentInvitations = this.invitations.slice(0, 3);
        // Reload organisations to show the new one
        this.loadOrganisations();
      },
      error: (err: any) => {
        const msg = err?.error?.message || 'Erreur lors de l\'acceptation';
        this.notif.error(msg);
      }
    });
  }

  declineInvitation(invitation: InvitationModel) {
    this.invitationService.decline(invitation.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.info('Invitation refusée');
        this.invitations = this.invitations.filter(i => i.id !== invitation.id);
        this.recentInvitations = this.invitations.slice(0, 3);
      },
      error: (err: any) => {
        const msg = err?.error?.message || 'Erreur lors du refus';
        this.notif.error(msg);
      }
    });
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu() {
    this.showUserMenu = false;
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/landing']);
  }
}
