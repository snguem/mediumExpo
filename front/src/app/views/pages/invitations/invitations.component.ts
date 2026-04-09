import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvitationService } from '../../../services/invitation.service';
import { InvitationModel } from '../../../models/invitation.model';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-invitations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './invitations.component.html',
  styleUrl: './invitations.component.scss'
})
export class InvitationsComponent implements OnInit, OnDestroy {
  private invitationService = inject(InvitationService);
  private toastr = inject(ToastrService);
  private destroy$ = new Subject<void>();

  invitations: InvitationModel[] = [];
  isLoading = false;

  ngOnInit() {
    this.loadInvitations();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadInvitations() {
    this.isLoading = true;
    this.invitationService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isLoading = false;
          if (response?.payload) {
            this.invitations = response.payload;
          } else if (Array.isArray(response)) {
            this.invitations = response;
          } else {
            this.invitations = [];
          }
        },
        error: () => {
          this.isLoading = false;
          this.toastr.error('Erreur lors du chargement des invitations');
          this.invitations = [];
        }
      });
  }

  acceptInvitation(invitation: InvitationModel) {
    this.invitationService.update(invitation.id, { ...invitation, confirmer: true, active: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastr.success('Invitation acceptée');
          this.loadInvitations();
        },
        error: () => {
          this.toastr.error("Erreur lors de l'acceptation");
        }
      });
  }

  rejectInvitation(invitation: InvitationModel) {
    this.invitationService.update(invitation.id, { ...invitation, confirmer: false, active: false })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastr.success('Invitation refusée');
          this.loadInvitations();
        },
        error: () => {
          this.toastr.error('Erreur lors du refus');
        }
      });
  }

  getStatusLabel(inv: InvitationModel): string {
    if (inv.confirmer) return 'Acceptée';
    if (!inv.active) return 'Refusée';
    return 'En attente';
  }

  getStatusClass(inv: InvitationModel): string {
    if (inv.confirmer) return 'accepted';
    if (!inv.active) return 'rejected';
    return 'pending';
  }
}
