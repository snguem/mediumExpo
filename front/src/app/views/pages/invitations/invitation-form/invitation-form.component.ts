import {
  Component, OnInit, OnDestroy, inject,
  Output, EventEmitter, Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { InvitationService } from '../../../../services/invitation.service';
import { SupplementInvitationService } from '../../../../services/supplement-invitation.service';
import { ClasseService } from '../../../../services/classe.service';
import { ClasseModel } from '../../../../models/classe.model';
import { AuthService } from '../../../../core/auth/auth.service';

export type InvitationRole = 'GESTIONNAIRE' | 'PROFESSEUR';

@Component({
  selector: 'app-invitation-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './invitation-form.component.html',
  styleUrl: './invitation-form.component.scss'
})
export class InvitationFormComponent implements OnInit, OnDestroy {
  @Input() orgId!: number;
  @Input() role!: InvitationRole;
  @Input() classeProfilId: number | null = null;
  @Output() onSuccess = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  private invitationService = inject(InvitationService);
  private supplementService = inject(SupplementInvitationService);
  private classeService = inject(ClasseService);
  private authService = inject(AuthService);
  private toastr = inject(ToastrService);
  private destroy$ = new Subject<void>();

  // Emails management
  emails: string[] = [''];
  emailErrors: string[] = [''];

  // Classes
  classes: ClasseModel[] = [];
  selectedClasseIds: Set<number> = new Set();
  classesLoading = false;

  // Message
  message = '';

  // Submission
  isLoading = false;

  get roleLabel(): string {
    return this.role === 'GESTIONNAIRE' ? 'Gestionnaire' : 'Évaluateur';
  }

  get roleIcon(): string {
    return this.role === 'GESTIONNAIRE' ? 'bx bx-briefcase' : 'bx bx-user-check';
  }

  get roleColor(): string {
    return this.role === 'GESTIONNAIRE' ? 'orange' : 'purple';
  }

  ngOnInit() {
    this.loadClasses();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadClasses() {
    this.classesLoading = true;
    const params: any = { organisation_id: this.orgId, active: true };
    if (this.classeProfilId) {
      params.profil_id = this.classeProfilId;
    }
    this.classeService.getAll(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.classes = res?.data || res || [];
          this.classesLoading = false;
        },
        error: () => {
          this.toastr.error('Impossible de charger les classes');
          this.classesLoading = false;
        }
      });
  }

  // ─── EMAIL MANAGEMENT ─────────────────────────────────────
  addEmail() {
    this.emails.push('');
    this.emailErrors.push('');
  }

  removeEmail(index: number) {
    if (this.emails.length === 1) return;
    this.emails.splice(index, 1);
    this.emailErrors.splice(index, 1);
  }

  trackByIndex(index: number): number {
    return index;
  }

  validateEmail(index: number) {
    const val = this.emails[index];
    if (!val || val.trim() === '') {
      this.emailErrors[index] = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
      this.emailErrors[index] = 'Email invalide';
    } else {
      this.emailErrors[index] = '';
    }
  }

  // ─── CLASS SELECTION ──────────────────────────────────────
  toggleClasse(id: number) {
    if (this.selectedClasseIds.has(id)) {
      this.selectedClasseIds.delete(id);
    } else {
      this.selectedClasseIds.add(id);
    }
  }

  isClassSelected(id: number): boolean {
    return this.selectedClasseIds.has(id);
  }

  // ─── VALIDATION ───────────────────────────────────────────
  get validEmailsCount(): number {
    return this.emails.filter(e => !!e && !!e.trim()).length;
  }

  get isFormValid(): boolean {
    const validEmails = this.emails.filter(e => e.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()));
    return validEmails.length > 0 && this.selectedClasseIds.size > 0;
  }

  // ─── SUBMIT ───────────────────────────────────────────────
  submit() {
    // Validate all emails
    this.emails.forEach((_, i) => this.validateEmail(i));
    if (!this.isFormValid) return;

    this.isLoading = true;

    const currentUser = this.authService.currentUserValue;
    const creatorMail = currentUser?.email || currentUser?.username || '';
    const classIds = Array.from(this.selectedClasseIds);
    const validEmails = this.emails.filter(e => e.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())).map(e => e.trim());

    // Build one invitation per email, each with role + email_destinataire + class supplements
    const invitationCreations = validEmails.map(email => {
      const invPayload = {
        name: `Invitation ${this.roleLabel} — ${email}`,
        message: this.message || null,
        type: 'classe',
        createur_mail: creatorMail || null,
        email_destinataire: email,
        role: this.role,
        active: true,
        confirmer: false,
      };
      return this.invitationService.create(invPayload as any);
    });

    forkJoin(invitationCreations)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (results: any[]) => {
          // For each created invitation, create supplement links for every selected class
          const supplementCreations = results.flatMap((res: any) => {
            const invId: number = res?.data?.id || res?.payload?.id || res?.id;
            return classIds.map(classeId =>
              this.supplementService.create({ invitation_id: invId, classe_id: classeId } as any)
            );
          });

          if (supplementCreations.length === 0) {
            this.isLoading = false;
            this.toastr.success(`${validEmails.length} invitation(s) envoyée(s)`);
            this.onSuccess.emit();
            return;
          }

          forkJoin(supplementCreations)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.isLoading = false;
                const count = validEmails.length;
                this.toastr.success(`${count} invitation(s) créée(s) avec ${classIds.length} classe(s) chacune`);
                this.onSuccess.emit();
              },
              error: () => {
                this.isLoading = false;
                this.toastr.warning('Invitations créées mais erreur sur les liaisons classes');
                this.onSuccess.emit();
              }
            });
        },
        error: (err: any) => {
          this.isLoading = false;
          const msg = err?.error?.message || 'Erreur lors de la création des invitations';
          this.toastr.error(msg);
        }
      });
  }

  cancel() {
    this.onCancel.emit();
  }
}
