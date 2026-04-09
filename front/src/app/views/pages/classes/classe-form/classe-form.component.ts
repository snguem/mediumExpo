import {
  Component, OnInit, OnDestroy, inject,
  Output, EventEmitter, Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ClasseService } from '../../../../services/classe.service';

@Component({
  selector: 'app-classe-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './classe-form.component.html',
  styleUrl: './classe-form.component.scss'
})
export class ClasseFormComponent implements OnInit, OnDestroy {
  @Input() orgId!: number;
  @Input() profilId!: number;
  @Output() onSuccess = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  private classeService = inject(ClasseService);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  isLoading = false;

  ngOnInit() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  submit() {
    if (this.form.invalid) return;
    this.isLoading = true;

    const payload = {
      name: this.form.value.name,
      organisation_id: this.orgId,
      profil_id: this.profilId,
      active: true,
    };

    this.classeService.create(payload as any)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.toastr.success('Classe créée avec succès');
          this.onSuccess.emit();
        },
        error: (err: any) => {
          this.isLoading = false;
          const msg = err?.error?.message || 'Erreur lors de la création';
          this.toastr.error(msg);
        }
      });
  }

  cancel() {
    this.onCancel.emit();
  }
}
