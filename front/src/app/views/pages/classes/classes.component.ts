import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../core/utils/main.component.classe';
import { ClasseService } from '../../../services/classe.service';
import { MembreClasseService } from '../../../services/membre-classe.service';
import { OrganisationContextService } from '../../../services/organisation-context.service';
import { RoleService } from '../../../services/role.service';
import { ClasseModel } from '../../../models/classe.model';
import { ProfilModel } from '../../../models/profil.model';
import { ClasseFormComponent } from './classe-form/classe-form.component';
import { InvitationFormComponent, InvitationRole } from '../invitations/invitation-form/invitation-form.component';
import { InvitationService } from '../../../services/invitation.service';
import { SupplementInvitationService } from '../../../services/supplement-invitation.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-classes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ClasseFormComponent, InvitationFormComponent],
  templateUrl: './classes.component.html',
  styleUrl: './classes.component.scss'
})
export class ClassesComponent extends MainComponent implements OnInit, OnDestroy {
  private classeService = inject(ClasseService);
  private membreClasseService = inject(MembreClasseService);
  private orgContextService = inject(OrganisationContextService);
  private roleService = inject(RoleService);
  private invitationService = inject(InvitationService);
  private supplementService = inject(SupplementInvitationService);
  private destroy$ = new Subject<void>();

  isLoading = true;
  orgId: number = 0;
  currentRole: string = '';
  currentProfil: ProfilModel | null = null;

  // Data
  classes: ClasseModel[] = [];
  filteredClasses: ClasseModel[] = [];

  // Filters
  statusFilter: 'all' | 'active' | 'archived' = 'active';
  searchQuery = '';

  // Student modal
  showStudentModal = false;
  selectedClasse: ClasseModel | null = null;
  students: any[] = [];
  loadingStudents = false;

  // Classe create modal
  showClasseModal = false;

  // Invitation modal
  showInvitationModal = false;
  invitationRole: InvitationRole = 'GESTIONNAIRE';

  // Student invite modal
  showStudentInviteModal = false;
  studentInviteClasse: ClasseModel | null = null;
  studentEmails: string[] = [''];
  studentInviteMessage: string = '';
  isInvitingStudents = false;

  ngOnInit() {
    this.orgContextService.currentProfil$.pipe(takeUntil(this.destroy$)).subscribe(profil => {
      this.currentProfil = profil;
    });

    this.roleService.currentRole$.pipe(takeUntil(this.destroy$)).subscribe(role => {
      this.currentRole = this.roleService.normalizeRole(role || '');
    });

    this.orgContextService.currentOrganisation$.pipe(takeUntil(this.destroy$)).subscribe(org => {
      if (!org) return;
      this.orgId = org.id;
      this.loadClasses();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadClasses() {
    if (!this.orgId) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    const filters: any = { organisation_id: this.orgId };

    if (this.currentRole === 'GESTIONNAIRE' && this.currentProfil) {
      filters['profil_id'] = this.currentProfil.id;
    } else if (this.currentRole === 'PROFESSEUR' && this.currentProfil) {
      filters['evaluateur_profil_id'] = this.currentProfil.id;
    } else if (this.currentRole === 'ETUDIANT' && this.currentProfil) {
      filters['membre_profil_id'] = this.currentProfil.id;
    }

    this.classeService.getAll(filters).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        this.classes = response?.data || response || [];
        this.applyFilters();
        this.isLoading = false;
      },
      error: (et:any) => {
        console.error('Error loading classes:', et);
        this.notif.error('Erreur lors du chargement des classes');
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    let result = [...this.classes];

    if (this.statusFilter === 'active') {
      result = result.filter(c => c.active);
    } else if (this.statusFilter === 'archived') {
      result = result.filter(c => !c.active);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name?.toLowerCase().includes(q) || c.code?.toLowerCase().includes(q)
      );
    }

    this.filteredClasses = result;
  }

  onSearchInput() {
    this.applyFilters();
  }

  setStatusFilter(status: 'all' | 'active' | 'archived') {
    this.statusFilter = status;
    this.applyFilters();
  }

  openStudentModal(classe: ClasseModel) {
    this.selectedClasse = classe;
    this.showStudentModal = true;
    this.students = [];
    this.loadingStudents = true;

    this.membreClasseService.getAll({ classe_id: classe.id }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        this.students = response?.data || response || [];
        this.loadingStudents = false;
      },
      error: () => {
        this.notif.error('Erreur lors du chargement des étudiants');
        this.loadingStudents = false;
      }
    });
  }

  closeStudentModal() {
    this.showStudentModal = false;
    this.selectedClasse = null;
    this.students = [];
  }

  openClasseModal() {
    this.showClasseModal = true;
  }

  closeClasseModal() {
    this.showClasseModal = false;
  }

  onClasseCreated() {
    this.showClasseModal = false;
    this.loadClasses();
  }

  openInvitationModal(role: InvitationRole) {
    this.invitationRole = role;
    this.showInvitationModal = true;
  }

  closeInvitationModal() {
    this.showInvitationModal = false;
  }

  onInvitationSuccess() {
    this.showInvitationModal = false;
  }

  // --- Student invitation ---
  openStudentInviteModal(classe: ClasseModel) {
    this.studentInviteClasse = classe;
    this.studentEmails = [''];
    this.studentInviteMessage = '';
    this.showStudentInviteModal = true;
  }

  closeStudentInviteModal() {
    this.showStudentInviteModal = false;
    this.studentInviteClasse = null;
  }

  addStudentEmail() {
    this.studentEmails.push('');
  }

  removeStudentEmail(index: number) {
    if (this.studentEmails.length === 1) return;
    this.studentEmails.splice(index, 1);
  }

  trackByIndex(index: number): number {
    return index;
  }

  get validStudentEmails(): string[] {
    return this.studentEmails
      .map(e => e.trim())
      .filter(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  }

  submitStudentInvitations() {
    const emails = this.validStudentEmails;
    if (emails.length === 0) {
      this.notif.error('Veuillez entrer au moins un email valide');
      return;
    }
    if (!this.studentInviteClasse) return;

    this.isInvitingStudents = true;
    const currentUser = this.authService.currentUserValue;
    const creatorMail = currentUser?.email || currentUser?.username || '';
    const classeId = this.studentInviteClasse.id;

    const invCreations = emails.map(email =>
      this.invitationService.create({
        name: `Invitation étudiant — ${email}`,
        message: this.studentInviteMessage || null,
        type: 'classe',
        createur_mail: creatorMail || null,
        email_destinataire: email,
        role: 'ETUDIANT',
        active: true,
        confirmer: false,
      } as any)
    );

    forkJoin(invCreations)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (results: any[]) => {
          const supplementCreations = results.map((res: any) => {
            const invId = res?.data?.id || res?.payload?.id || res?.id;
            return this.supplementService.create({ invitation_id: invId, classe_id: classeId } as any);
          });

          if (supplementCreations.length === 0) {
            this.isInvitingStudents = false;
            this.notif.success(`${emails.length} invitation(s) envoyée(s)`);
            this.closeStudentInviteModal();
            return;
          }

          forkJoin(supplementCreations)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.isInvitingStudents = false;
                this.notif.success(`${emails.length} invitation(s) envoyée(s) pour ${this.studentInviteClasse?.name}`);
                this.closeStudentInviteModal();
              },
              error: () => {
                this.isInvitingStudents = false;
                this.notif.warning('Invitations créées mais erreur sur la liaison classe');
                this.closeStudentInviteModal();
              }
            });
        },
        error: () => {
          this.isInvitingStudents = false;
          this.notif.error('Erreur lors de la création des invitations');
        }
      });
  }

  copyLink(type: string, code: string) {
    const baseUrl = window.location.origin;
    const urls: { [key: string]: string } = {
      evaluateur: `${baseUrl}/join/${code}?role=PROFESSEUR`,
      gestionnaire: `${baseUrl}/join/${code}?role=GESTIONNAIRE`,
      etudiant: `${baseUrl}/join/${code}?role=ETUDIANT`,
    };

    const url = urls[type] || `${baseUrl}/join/${code}`;
    navigator.clipboard.writeText(url).then(() => {
      this.notif.success('Lien copié !');
    }).catch(() => {
      this.notif.error('Impossible de copier le lien');
    });
  }

  get isAdmin(): boolean {
    const normalized = this.roleService.normalizeRole(this.currentRole || '');
    return normalized === 'ADMINISTRATEUR' || normalized === 'ADMIN';
  }
  get isGestionnaire(): boolean { return this.currentRole === 'GESTIONNAIRE'; }
  get isEvaluateur(): boolean { return this.currentRole === 'PROFESSEUR'; }
  get isEtudiant(): boolean { return this.currentRole === 'ETUDIANT'; }
}
