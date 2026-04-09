import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MainComponent } from '../../../../core/utils/main.component.classe';
import { DevoirService } from '../../../../services/devoir.service';
import { ClasseService } from '../../../../services/classe.service';
import { ClasseDevoirService } from '../../../../services/classe-devoir.service';
import { OrganisationContextService } from '../../../../services/organisation-context.service';
import { RoleService } from '../../../../services/role.service';
import { RestitutionService } from '../../../../services/restitution.service';
import { DevoirModel } from '../../../../models/devoir.model';
import { ClasseModel } from '../../../../models/classe.model';
import { ProfilModel } from '../../../../models/profil.model';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { InvitationService } from '../../../../services/invitation.service';
import { GroupeService } from '../../../../services/groupe.service';

@Component({
  selector: 'app-devoir-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './devoir-detail.component.html',
  styleUrl: './devoir-detail.component.scss'
})
export class DevoirDetailComponent extends MainComponent implements OnInit, OnDestroy {
  private devoirService = inject(DevoirService);
  private classeService = inject(ClasseService);
  private classeDevoirService = inject(ClasseDevoirService);
  private orgContextService = inject(OrganisationContextService);
  private roleService = inject(RoleService);
  private restitutionService = inject(RestitutionService);
  private activatedRoute = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private invitationService = inject(InvitationService);
  private groupeService = inject(GroupeService);
  private destroy$ = new Subject<void>();

  devoir: any = null;
  orgId: number = 0;
  orgCode: string = '';
  currentRole: string = '';
  currentProfil: ProfilModel | null = null;
  isLoading = true;
  devoirId: number = 0;

  activeTab: 'etudiants' | 'classes' | 'groupes' | 'restitutions' | 'notes' | 'mongroupe' = 'etudiants';

  // Classes tab
  availableClasses: ClasseModel[] = [];
  showAddClasseModal = false;
  isAttaching = false;

  // Invite modal
  showInviteModal = false;
  inviteGroupeId: number = 0;
  inviteGroupeName: string = '';
  inviteEmail: string = '';
  isInviting = false;

  // Create groupe modal
  showCreateGroupeModal = false;
  newGroupeName: string = '';
  isCreatingGroupe = false;

  // Share link modal
  showShareModal = false;
  shareLink: string = '';
  shareGroupeName: string = '';
  linkCopied = false;

  // Restitution submission (student)
  showRestitutionModal = false;
  restitutionDescription = '';
  restitutionFiles: File[] = [];
  restitutionLinks: string[] = [];
  newLink = '';
  isSubmittingRestitution = false;
  restitutionGroupeId: number | null = null;

  // Edit mode
  isEditMode = false;
  editRestitutionId: number | null = null;
  existingRessources: any[] = [];
  deletedRessourceIds: number[] = [];

  // Viewer modal (docs + links)
  showViewerModal = false;
  viewerRestitution: any = null;

  // Grading modal (evaluator)
  showGradeModal = false;
  gradeRestitution: any = null;
  gradeNote: number | null = null;
  isGrading = false;

  // Relevé de notes filters
  notesFilterType: 'all' | 'solo' | 'groupe' = 'all';
  notesSearchQuery = '';
  notesFilterClasse = '';

  // ── Computed ──────────────────────────────────────────

  get linkedClasses(): any[] { return this.devoir?.class_devoirs || []; }

  get allStudents(): any[] {
    const students: any[] = [];
    const seen = new Set<number>();
    for (const cd of this.linkedClasses) {
      for (const mc of cd.classe?.membre_classes || []) {
        if (mc.profil && !seen.has(mc.profil.id)) {
          seen.add(mc.profil.id);
          students.push({ ...mc.profil, classeName: cd.classe?.name, classeId: cd.classe?.id });
        }
      }
    }
    return students;
  }

  get groupes(): any[] { return this.devoir?.groupes || []; }

  get allRestitutions(): any[] {
    const restitutions: any[] = [];
    const seen = new Set<number>();
    // Solo restitutions (from devoir.restitutions where profil_id is set)
    for (const r of this.devoir?.restitutions || []) {
      if (r.profil_id && !r.groupe_id) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          restitutions.push({
            ...r,
            type: 'solo',
            studentName: r.profil?.user?.name || r.profil?.user?.username || '—',
            groupeName: '—',
            groupeCode: '',
          });
        }
      }
    }
    // Groupe restitutions
    for (const r of this.devoir?.restitutions || []) {
      if (r.groupe_id && !seen.has(r.id)) {
        seen.add(r.id);
        restitutions.push({
          ...r,
          type: 'groupe',
          studentName: r.membre_groupe?.profil?.user?.name || '—',
          groupeName: r.groupe?.name || '—',
          groupeCode: r.groupe?.code || '',
        });
      }
    }
    return restitutions;
  }

  get isEtudiant(): boolean { return this.currentRole === 'ETUDIANT'; }
  get isEvaluateur(): boolean { return this.currentRole === 'PROFESSEUR'; }
  get canManage(): boolean { return this.currentRole === 'GESTIONNAIRE' || this.currentRole === 'PROFESSEUR'; }

  // Student's group and its members
  get myGroupe(): any {
    if (!this.myGroupeMembership) return null;
    return this.myGroupeMembership.groupe;
  }
  get myGroupeMembers(): any[] {
    if (!this.myGroupe) return [];
    return this.myGroupe.membre_groupes || [];
  }

  // Student: find my profil in allStudents
  get myProfilId(): number { return this.currentProfil?.id || 0; }

  get myRestitution(): any {
    return this.allRestitutions.find(r => {
      if (this.devoir?.type === 'groupe') {
        return r.groupe_id && this.myGroupeMembership?.groupe_id === r.groupe_id;
      }
      return r.profil_id === this.myProfilId;
    });
  }

  get myGroupeMembership(): any {
    for (const g of this.groupes) {
      const mg = (g.membre_groupes || []).find((m: any) => m.profil_id === this.myProfilId);
      if (mg) return { ...mg, groupe: g, groupe_id: g.id };
    }
    return null;
  }

  get canSubmitRestitution(): boolean {
    if (this.devoir?.clos) return false;
    if (!this.isEtudiant) return false;
    if (this.myRestitution) return false; // Already submitted
    if (this.devoir?.type === 'groupe') return !!this.myGroupeMembership;
    return true;
  }

  get canEditRestitution(): boolean {
    if (!this.isEtudiant || !this.myRestitution) return false;
    if (this.devoir?.clos) return false;
    if (this.myRestitution.note !== null && this.myRestitution.note !== undefined) return false;
    return true;
  }

  // ── Notes tab computed ─────────

  get classeNames(): string[] {
    const names = new Set<string>();
    for (const cd of this.linkedClasses) {
      if (cd.classe?.name) names.add(cd.classe.name);
    }
    return Array.from(names);
  }

  get filteredNotes(): any[] {
    let items = this.allRestitutions;
    if (this.notesFilterType === 'solo') items = items.filter(r => r.type === 'solo');
    else if (this.notesFilterType === 'groupe') items = items.filter(r => r.type === 'groupe');
    if (this.notesSearchQuery.trim()) {
      const q = this.notesSearchQuery.toLowerCase();
      items = items.filter(r => r.studentName?.toLowerCase().includes(q) || r.groupeName?.toLowerCase().includes(q));
    }
    if (this.notesFilterClasse) {
      const classeStudentIds = new Set<number>();
      for (const cd of this.linkedClasses) {
        if (cd.classe?.name === this.notesFilterClasse) {
          for (const mc of cd.classe?.membre_classes || []) {
            if (mc.profil_id) classeStudentIds.add(mc.profil_id);
          }
        }
      }
      items = items.filter(r => {
        if (r.profil_id) return classeStudentIds.has(r.profil_id);
        if (r.membre_groupe?.profil_id) return classeStudentIds.has(r.membre_groupe.profil_id);
        return false;
      });
    }
    return items;
  }

  // Student-specific: only their data
  get myStudentNotes(): any[] {
    return this.allRestitutions.filter(r => {
      if (r.profil_id === this.myProfilId) return true;
      if (r.membre_groupe?.profil_id === this.myProfilId) return true;
      return false;
    });
  }

  // ── Lifecycle ─────────────────────────────────────────

  ngOnInit() {
    this.activatedRoute.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.devoirId = +params['devoirId'];
      if (this.devoirId) this.loadDevoir();
    });
    this.activatedRoute.parent?.parent?.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.orgCode = params['code'] || '';
    });
    this.orgContextService.currentOrganisation$.pipe(takeUntil(this.destroy$)).subscribe(org => {
      if (org) { this.orgId = org.id; if (!this.orgCode) this.orgCode = org.code || ''; }
    });
    this.orgContextService.currentProfil$.pipe(takeUntil(this.destroy$)).subscribe(profil => {
      this.currentProfil = profil;
    });
    this.roleService.getCurrentRole().pipe(takeUntil(this.destroy$)).subscribe(role => {
      this.currentRole = role;
      if (role === 'ETUDIANT') this.activeTab = 'restitutions';
    });
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  loadDevoir() {
    this.isLoading = true;
    this.devoirService.getId(this.devoirId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => { this.devoir = response?.data || response; this.isLoading = false; },
      error: () => { this.notif.error('Erreur lors du chargement du devoir'); this.isLoading = false; }
    });
  }

  setTab(tab: typeof this.activeTab) { this.activeTab = tab; }

  // ── Classes tab ─────────────────────────────────

  openAddClasseModal() { this.loadAvailableClasses(); this.showAddClasseModal = true; }
  closeAddClasseModal() { this.showAddClasseModal = false; }

  private loadAvailableClasses() {
    if (!this.orgId) return;
    this.classeService.getAll({ organisation_id: this.orgId, active: true }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        const all = response?.data || response || [];
        const linkedIds = new Set(this.linkedClasses.map((cd: any) => cd.classe_id));
        this.availableClasses = all.filter((c: ClasseModel) => !linkedIds.has(c.id));
      }
    });
  }

  attachClasse(classeId: number) {
    this.isAttaching = true;
    this.classeDevoirService.create({ classe_id: classeId, devoir_id: this.devoirId } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success('Classe ajoutée'); this.showAddClasseModal = false; this.isAttaching = false; this.loadDevoir(); },
      error: () => { this.notif.error('Erreur lors de l\'ajout de la classe'); this.isAttaching = false; }
    });
  }

  detachClasse(classeId: number, classeName: string) {
    if (!confirm(`Retirer la classe "${classeName}" ?`)) return;
    this.http.delete(`${environment.baseUrl}devoirs/${this.devoirId}/detach-classe/${classeId}`).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => { this.notif.success('Classe retirée'); this.devoir = response?.data || response; },
      error: () => { this.notif.error('Erreur lors du retrait de la classe'); }
    });
  }

  goBack() { this.router.navigate(['/dashboard/org', this.orgCode, 'devoirs']); }

  // ── Clôturer ────────────────────────────────────

  cloturerDevoir() {
    if (!confirm('Clôturer ce devoir ?')) return;
    this.devoirService.update(this.devoirId, { clos: true } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success('Devoir clôturé'); this.loadDevoir(); },
      error: () => this.notif.error('Erreur lors de la clôture')
    });
  }

  rouvrirDevoir() {
    if (!confirm('Rouvrir ce devoir ?')) return;
    this.devoirService.update(this.devoirId, { clos: false } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success('Devoir rouvert'); this.loadDevoir(); },
      error: () => this.notif.error('Erreur lors de la réouverture')
    });
  }

  // ── Invite / Share / Groupe ─────────────────────

  openInviteModal(groupe: any) { this.inviteGroupeId = groupe.id; this.inviteGroupeName = groupe.name; this.inviteEmail = ''; this.showInviteModal = true; }
  closeInviteModal() { this.showInviteModal = false; this.inviteEmail = ''; }

  sendInvitation() {
    if (!this.inviteEmail.trim()) { this.notif.error('Veuillez entrer un email'); return; }
    this.isInviting = true;
    this.invitationService.create({
      name: `Invitation groupe ${this.inviteGroupeName}`,
      email_destinataire: this.inviteEmail.trim(),
      groupe_id: this.inviteGroupeId,
      devoir_id: this.devoirId,
      role: 'etudiant',
      type: 'groupe',
      active: true, confirmer: false,
    } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success(`Invitation envoyée à ${this.inviteEmail}`); this.closeInviteModal(); this.isInviting = false; },
      error: () => { this.notif.error("Erreur lors de l'envoi"); this.isInviting = false; }
    });
  }

  openShareModal(groupe: any) {
    this.shareGroupeName = groupe.name;
    this.shareLink = `${window.location.origin}/join/${this.devoir?.code}/${groupe.code}`;
    this.linkCopied = false;
    this.showShareModal = true;
  }
  closeShareModal() { this.showShareModal = false; }
  copyShareLink() {
    navigator.clipboard.writeText(this.shareLink).then(() => {
      this.linkCopied = true; this.notif.success('Lien copié !');
      setTimeout(() => this.linkCopied = false, 2000);
    });
  }

  openCreateGroupeModal() { this.newGroupeName = ''; this.showCreateGroupeModal = true; }
  closeCreateGroupeModal() { this.showCreateGroupeModal = false; this.newGroupeName = ''; }

  createGroupe() {
    if (!this.newGroupeName.trim()) { this.notif.error('Entrez un nom'); return; }
    this.isCreatingGroupe = true;
    this.groupeService.create({ name: this.newGroupeName.trim(), devoir_id: this.devoirId, active: true } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success('Groupe créé'); this.closeCreateGroupeModal(); this.isCreatingGroupe = false; this.loadDevoir(); },
      error: () => { this.notif.error('Erreur'); this.isCreatingGroupe = false; }
    });
  }

  deleteGroupe(groupe: any) {
    if (!confirm(`Supprimer "${groupe.name}" ?`)) return;
    this.groupeService.delete(groupe.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.notif.success('Groupe supprimé'); this.loadDevoir(); },
      error: () => this.notif.error('Erreur lors de la suppression')
    });
  }

  // ── Restitution submission (Student) ────────────

  openRestitutionModal() {
    this.isEditMode = false;
    this.editRestitutionId = null;
    this.restitutionDescription = '';
    this.restitutionFiles = [];
    this.restitutionLinks = [];
    this.existingRessources = [];
    this.deletedRessourceIds = [];
    this.newLink = '';
    if (this.devoir?.type === 'groupe' && this.myGroupeMembership) {
      this.restitutionGroupeId = this.myGroupeMembership.groupe_id;
    } else {
      this.restitutionGroupeId = null;
    }
    this.showRestitutionModal = true;
  }

  openEditRestitutionModal() {
    if (!this.myRestitution) return;
    this.isEditMode = true;
    this.editRestitutionId = this.myRestitution.id;
    this.restitutionDescription = this.myRestitution.description || '';
    this.restitutionFiles = [];
    this.restitutionLinks = [];
    this.existingRessources = [...(this.myRestitution.ressources || [])];
    this.deletedRessourceIds = [];
    this.newLink = '';
    if (this.devoir?.type === 'groupe' && this.myGroupeMembership) {
      this.restitutionGroupeId = this.myGroupeMembership.groupe_id;
    } else {
      this.restitutionGroupeId = null;
    }
    this.showRestitutionModal = true;
  }

  closeRestitutionModal() { this.showRestitutionModal = false; this.isEditMode = false; this.editRestitutionId = null; }

  removeExistingRessource(res: any) {
    this.deletedRessourceIds.push(res.id);
    this.existingRessources = this.existingRessources.filter(r => r.id !== res.id);
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.restitutionFiles = Array.from(input.files);
    }
  }

  removeFile(index: number) { this.restitutionFiles.splice(index, 1); }

  addLink() {
    if (this.newLink.trim()) {
      this.restitutionLinks.push(this.newLink.trim());
      this.newLink = '';
    }
  }
  removeLink(index: number) { this.restitutionLinks.splice(index, 1); }

  submitRestitution() {
    this.isSubmittingRestitution = true;

    if (this.isEditMode && this.editRestitutionId) {
      const data: any = {
        date: new Date().toISOString().split('T')[0],
        description: this.restitutionDescription || '',
      };
      this.restitutionService.updateWithFiles(this.editRestitutionId, data, this.restitutionFiles, this.restitutionLinks, this.deletedRessourceIds)
        .pipe(takeUntil(this.destroy$)).subscribe({
          next: () => {
            this.notif.success('Restitution modifiée avec succès');
            this.closeRestitutionModal();
            this.isSubmittingRestitution = false;
            this.loadDevoir();
          },
          error: (err: any) => {
            this.notif.error(err?.error?.message || 'Erreur lors de la modification');
            this.isSubmittingRestitution = false;
          }
        });
      return;
    }

    const data: any = {
      devoir_id: this.devoirId,
      date: new Date().toISOString().split('T')[0],
      description: this.restitutionDescription || '',
      active: true,
    };

    if (this.devoir?.type === 'groupe' && this.myGroupeMembership) {
      data.groupe_id = this.myGroupeMembership.groupe_id;
      data.membre_groupe_id = this.myGroupeMembership.id;
    } else {
      data.profil_id = this.myProfilId;
    }

    this.restitutionService.createWithFiles(data, this.restitutionFiles, this.restitutionLinks).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.success('Restitution envoyée avec succès');
        this.closeRestitutionModal();
        this.isSubmittingRestitution = false;
        this.loadDevoir();
      },
      error: (err: any) => {
        this.notif.error(err?.error?.message || 'Erreur lors de l\'envoi');
        this.isSubmittingRestitution = false;
      }
    });
  }

  // ── Grading (Evaluator) ─────────────────────────

  // ── Viewer modal ────────────────────────────────

  openViewerModal(restitution: any) {
    this.viewerRestitution = restitution;
    this.showViewerModal = true;
  }
  closeViewerModal() { this.showViewerModal = false; this.viewerRestitution = null; }

  getViewerDocs(restitution: any): any[] {
    return (restitution?.ressources || []).filter((r: any) => r.type === 'doc');
  }
  getViewerLinks(restitution: any): any[] {
    return (restitution?.ressources || []).filter((r: any) => r.type === 'lien');
  }

  openGradeModal(restitution: any) {
    this.gradeRestitution = restitution;
    this.gradeNote = restitution.note ?? null;
    this.showGradeModal = true;
  }
  closeGradeModal() { this.showGradeModal = false; this.gradeRestitution = null; }

  submitGrade() {
    if (this.gradeNote === null || this.gradeNote === undefined) { this.notif.error('Entrez une note'); return; }
    this.isGrading = true;
    this.restitutionService.update(this.gradeRestitution.id, { note: this.gradeNote } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.success('Note attribuée');
        this.closeGradeModal();
        this.isGrading = false;
        this.loadDevoir();
      },
      error: () => { this.notif.error('Erreur lors de la notation'); this.isGrading = false; }
    });
  }

  resetNote() {
    if (!this.gradeRestitution) return;
    if (!confirm('Réinitialiser la note ? L\'étudiant pourra modifier sa restitution.')) return;
    this.isGrading = true;
    this.restitutionService.update(this.gradeRestitution.id, { note: null } as any).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notif.success('Note réinitialisée');
        this.closeGradeModal();
        this.isGrading = false;
        this.loadDevoir();
      },
      error: () => { this.notif.error('Erreur lors de la réinitialisation'); this.isGrading = false; }
    });
  }

  // ── Helpers ─────────────────────────────────────

  getResourceUrl(res: any): string {
    const url = res.url || '';
    if (res.type === 'lien' || url.startsWith('http')) return url;
    const backendHost = environment.baseUrl.replace(/\/api\/?$/, '');
    return backendHost + url;
  }

  getResourceName(res: any): string {
    if (res.type === 'lien') return res.url;
    const parts = (res.url || '').split('/');
    return parts[parts.length - 1] || 'Fichier';
  }

  getStudentName(profil: any): string { return profil?.user?.name || profil?.user?.username || '—'; }
  getStudentInitial(profil: any): string { return this.getStudentName(profil).charAt(0).toUpperCase(); }
  getStatusLabel(): string { if (this.devoir?.clos) return 'Terminé'; if (this.devoir?.active) return 'En cours'; return 'Inactif'; }
  getStatusClass(): string { if (this.devoir?.clos) return 'badge--archived'; if (this.devoir?.active) return 'badge--active'; return 'badge--gray'; }
}
